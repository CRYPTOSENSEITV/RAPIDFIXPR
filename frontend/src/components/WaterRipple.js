import { memo, useEffect, useRef } from 'react';
import './WaterRipple.css';

const FILTER_ID = 'rf-water-ripple';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
// 1×1 sRGB 128,128,128 — a valid feImage source so the filter never requests the page URL.
const NEUTRAL_MAP = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4AWNoaGj4DwAFhAKAfr3l1AAAAABJRU5ErkJggg==';

// Coarse simulation. The displayed map is blurred and bilinear-upscaled so the
// lens stays smooth instead of slicing letters on cell boundaries.
const CELL_PX = 22;
const MIN_COLS = 8;
const MAX_COLS = 28;
const MIN_ROWS = 6;
const MAX_ROWS = 20;
const UPSCALE = 4;

const DAMPING = 0.88;
const DROP_RADIUS_PX = 110;
const DROP_STRENGTH = 16;
const GRADIENT_GAIN = 4;
const MAX_CHANNEL_OFFSET = 28;
const DISPLACEMENT_SCALE = 72;
const MIN_DROP_DISTANCE_PX = 36;

// Upload the displacement image at a low rate. Pointer moves only stamp the
// simulation; the SVG filter is invalidated when this interval elapses.
const UPLOAD_INTERVAL_MS = 50;
const FLAT_OFFSET = 1.4;
const FLAT_UPLOADS = 3;
const MAX_STEPS = 150;

const MAX_TARGET_WIDTH = 1280;
const MAX_TARGET_HEIGHT = 280;
const MAX_TARGET_AREA = 220000;

const HOVER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

function supportsLiveDisplacement() {
  if (typeof document === 'undefined') return false;
  if (typeof SVGFEDisplacementMapElement === 'undefined') return false;
  const canvas = document.createElement('canvas');
  if (!canvas.getContext || typeof canvas.toDataURL !== 'function') return false;

  const ua = navigator.userAgent || '';
  // WebKit applies live feImage displacement maps incorrectly (blank or blown-out).
  // Chromium (Chrome, Edge, Opera) and Firefox are the engines this targets.
  const isBlink = /Chrome\/|Chromium\/|Edg\/|OPR\//.test(ua) && !/CriOS|EdgiOS|OPiOS/.test(ua);
  const isFirefox = /Firefox\//.test(ua) && !/Seamonkey/.test(ua) && !/FxiOS/.test(ua);
  return isBlink || isFirefox;
}

function clampByte(value) {
  if (value < 0) return 0;
  if (value > 255) return 255;
  return value | 0;
}

function makeGrid(width, height) {
  const cols = Math.max(MIN_COLS, Math.min(MAX_COLS, Math.round(width / CELL_PX)));
  const rows = Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.round(height / CELL_PX)));
  const count = cols * rows;
  return {
    cols,
    rows,
    curr: new Float32Array(count),
    prev: new Float32Array(count),
    blur: new Float32Array(count),
    tmp: new Float32Array(count),
    smooth: new Float32Array(count),
  };
}

function disturb(grid, u, v, radiusPx, strength, sectionWidth, sectionHeight) {
  const { cols, rows, curr } = grid;
  const cx = u * (cols - 1);
  const cy = v * (rows - 1);
  const rx = Math.max(2.2, radiusPx / (sectionWidth / cols));
  const ry = Math.max(2.2, radiusPx / (sectionHeight / rows));
  const x0 = Math.max(1, Math.floor(cx - rx - 1));
  const x1 = Math.min(cols - 2, Math.ceil(cx + rx + 1));
  const y0 = Math.max(1, Math.floor(cy - ry - 1));
  const y1 = Math.min(rows - 2, Math.ceil(cy + ry + 1));

  for (let y = y0; y <= y1; y += 1) {
    const row = y * cols;
    for (let x = x0; x <= x1; x += 1) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1) {
        curr[row + x] += strength * Math.cos(dist * Math.PI * 0.5);
      }
    }
  }
}

function stepWave(grid) {
  const { cols, rows } = grid;
  const curr = grid.curr;
  const prev = grid.prev;
  let maxAbs = 0;

  for (let y = 1; y < rows - 1; y += 1) {
    const row = y * cols;
    for (let x = 1; x < cols - 1; x += 1) {
      const i = row + x;
      const neighbors = curr[i - 1] + curr[i + 1] + curr[i - cols] + curr[i + cols];
      let value = (neighbors * 0.5 - prev[i]) * DAMPING;
      if (value > 80) value = 80;
      else if (value < -80) value = -80;
      prev[i] = value;
      const abs = value < 0 ? -value : value;
      if (abs > maxAbs) maxAbs = abs;
    }
  }

  grid.curr = prev;
  grid.prev = curr;
  return maxAbs;
}

function sampleAt(buf, cols, rows, x, y) {
  const xx = x < 0 ? 0 : (x >= cols ? cols - 1 : x);
  const yy = y < 0 ? 0 : (y >= rows ? rows - 1 : y);
  return buf[yy * cols + xx];
}

function blur5(src, tmp, dst, cols, rows) {
  const weights = [1, 4, 6, 4, 1];
  for (let y = 0; y < rows; y += 1) {
    const row = y * cols;
    for (let x = 0; x < cols; x += 1) {
      let sum = 0;
      for (let k = -2; k <= 2; k += 1) sum += weights[k + 2] * sampleAt(src, cols, rows, x + k, y);
      tmp[row + x] = sum / 16;
    }
  }
  for (let y = 0; y < rows; y += 1) {
    const row = y * cols;
    for (let x = 0; x < cols; x += 1) {
      let sum = 0;
      for (let k = -2; k <= 2; k += 1) sum += weights[k + 2] * sampleAt(tmp, cols, rows, x, y + k);
      dst[row + x] = sum / 16;
    }
  }
}

function renderDisplacement(grid, imageData) {
  const { cols, rows, curr, blur, tmp, smooth } = grid;
  blur5(curr, tmp, smooth, cols, rows);
  blur5(smooth, tmp, blur, cols, rows);
  blur5(blur, tmp, smooth, cols, rows);
  blur5(smooth, tmp, blur, cols, rows);

  const data = imageData.data;
  let maxOffset = 0;
  const edge = 1.25;

  for (let y = 0; y < rows; y += 1) {
    const row = y * cols;
    const yFade = Math.min(1, y / edge, (rows - 1 - y) / edge);
    for (let x = 0; x < cols; x += 1) {
      const i = row + x;
      const xFade = Math.min(1, x / edge, (cols - 1 - x) / edge);
      const fade = xFade * yFade;
      let dx = 0;
      let dy = 0;
      if (x > 0 && x < cols - 1) dx = blur[i - 1] - blur[i + 1];
      if (y > 0 && y < rows - 1) dy = blur[i - cols] - blur[i + cols];
      let ox = dx * GRADIENT_GAIN * fade;
      let oy = dy * GRADIENT_GAIN * fade;
      if (ox > MAX_CHANNEL_OFFSET) ox = MAX_CHANNEL_OFFSET;
      else if (ox < -MAX_CHANNEL_OFFSET) ox = -MAX_CHANNEL_OFFSET;
      if (oy > MAX_CHANNEL_OFFSET) oy = MAX_CHANNEL_OFFSET;
      else if (oy < -MAX_CHANNEL_OFFSET) oy = -MAX_CHANNEL_OFFSET;
      const ax = ox < 0 ? -ox : ox;
      const ay = oy < 0 ? -oy : oy;
      if (ax > maxOffset) maxOffset = ax;
      if (ay > maxOffset) maxOffset = ay;
      const p = i * 4;
      data[p] = clampByte(128 + ox);
      data[p + 1] = clampByte(128 + oy);
      data[p + 2] = 128;
      data[p + 3] = 255;
    }
  }

  return maxOffset;
}

function pickTarget(host, x, y) {
  let node = document.elementFromPoint(x, y);
  if (!node || !host.contains(node)) return null;

  let chosen = null;
  let chosenArea = 0;
  while (node && node !== host) {
    if (node.matches('section, footer, main')) break;
    const rect = node.getBoundingClientRect();
    const area = rect.width * rect.height;
    if (
      rect.width >= 96
      && rect.height >= 32
      && rect.width <= MAX_TARGET_WIDTH
      && rect.height <= MAX_TARGET_HEIGHT
      && area <= MAX_TARGET_AREA
      && area > chosenArea
    ) {
      chosen = node;
      chosenArea = area;
    }
    node = node.parentElement;
  }
  return chosen;
}

function isPinned(host, el) {
  let node = el;
  while (node && node !== host) {
    const position = window.getComputedStyle(node).position;
    if (position === 'fixed' || position === 'sticky') return true;
    node = node.parentElement;
  }
  return false;
}

/**
 * Cursor ripples on the block under the pointer (a card, button row, or copy
 * column — never a full-page section). A blurred, upscaled displacement map
 * lenses that block. The SVG filter is removed when the water is flat.
 */
function startWaterRipple(host, svg) {
  const filter = svg.querySelector('filter');
  const feImage = svg.querySelector('feImage');
  const displacement = svg.querySelector('feDisplacementMap');
  if (!filter || !feImage || !displacement) return function noop() {};

  const small = document.createElement('canvas');
  const smallCtx = small.getContext('2d', { willReadFrequently: true });
  const big = document.createElement('canvas');
  const bigCtx = big.getContext('2d');
  if (!smallCtx || !bigCtx) return function noop() {};
  bigCtx.imageSmoothingEnabled = true;
  bigCtx.imageSmoothingQuality = 'high';

  let activeEl = null;
  let grid = null;
  let imageData = null;
  let rafId = 0;
  let steps = 0;
  let flatUploads = 0;
  let lastDropX = -1e6;
  let lastDropY = -1e6;
  let lastUpload = 0;
  let dirty = false;
  let running = true;

  function syncCanvases() {
    const { cols, rows } = grid;
    if (small.width !== cols || small.height !== rows) {
      small.width = cols;
      small.height = rows;
      imageData = smallCtx.createImageData(cols, rows);
    }
    const upW = cols * UPSCALE;
    const upH = rows * UPSCALE;
    if (big.width !== upW || big.height !== upH) {
      big.width = upW;
      big.height = upH;
    }
  }

  function sizeFilter(el) {
    const width = Math.max(1, el.offsetWidth);
    const height = Math.max(1, el.offsetHeight);
    filter.setAttribute('x', '0');
    filter.setAttribute('y', '0');
    filter.setAttribute('width', String(width));
    filter.setAttribute('height', String(height));
    feImage.setAttribute('x', '0');
    feImage.setAttribute('y', '0');
    feImage.setAttribute('width', String(width));
    feImage.setAttribute('height', String(height));
    feImage.setAttribute('preserveAspectRatio', 'none');
    displacement.setAttribute('scale', String(DISPLACEMENT_SCALE));
    return { width, height };
  }

  function clearActive() {
    if (activeEl) activeEl.style.filter = '';
    activeEl = null;
    grid = null;
    imageData = null;
  }

  function attach(el) {
    if (activeEl === el && grid) return;
    clearActive();
    if (!el || isPinned(host, el)) return;
    const { width, height } = sizeFilter(el);
    grid = makeGrid(width, height);
    activeEl = el;
    syncCanvases();
    flatUploads = 0;
    steps = 0;
  }

  function publish() {
    if (!grid || !imageData || !activeEl) return 0;
    const maxOffset = renderDisplacement(grid, imageData);
    smallCtx.putImageData(imageData, 0, 0);
    bigCtx.drawImage(small, 0, 0, big.width, big.height);
    const url = big.toDataURL('image/png');
    feImage.setAttribute('href', url);
    feImage.setAttributeNS(XLINK_NS, 'href', url);
    if (maxOffset > FLAT_OFFSET) {
      if (!activeEl.style.filter || activeEl.style.filter.indexOf(FILTER_ID) === -1) {
        activeEl.style.filter = `url(#${FILTER_ID})`;
      }
    }
    return maxOffset;
  }

  function settle() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    dirty = false;
    flatUploads = 0;
    steps = 0;
    clearActive();
  }

  function tick(now) {
    rafId = 0;
    if (!running || !grid || !activeEl) return;
    if (document.hidden) {
      settle();
      return;
    }

    const amplitude = stepWave(grid);
    steps += 1;
    if (amplitude > 0.2) dirty = true;

    if (dirty && now - lastUpload >= UPLOAD_INTERVAL_MS) {
      const offset = publish();
      dirty = false;
      lastUpload = now;
      if (offset <= FLAT_OFFSET) flatUploads += 1;
      else flatUploads = 0;
    } else if (!dirty) {
      flatUploads += 1;
    }

    if (flatUploads >= FLAT_UPLOADS || steps >= MAX_STEPS) {
      settle();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!rafId && running && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function dropAt(clientX, clientY) {
    const el = pickTarget(host, clientX, clientY);
    if (!el) return;
    attach(el);
    if (!grid || !activeEl) return;
    const rect = activeEl.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const u = (clientX - rect.left) / rect.width;
    const v = (clientY - rect.top) / rect.height;
    disturb(grid, u, v, DROP_RADIUS_PX, DROP_STRENGTH, rect.width, rect.height);
    dirty = true;
    steps = 0;
    flatUploads = 0;
  }

  function onPointerMove(event) {
    if (!running) return;
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const x = event.clientX;
    const y = event.clientY;
    const distance = Math.hypot(x - lastDropX, y - lastDropY);
    if (distance < MIN_DROP_DISTANCE_PX) return;

    if (distance > MIN_DROP_DISTANCE_PX * 4 && lastDropX > -1000) {
      const count = Math.min(4, Math.floor(distance / MIN_DROP_DISTANCE_PX));
      for (let i = 1; i <= count; i += 1) {
        const t = i / count;
        dropAt(lastDropX + (x - lastDropX) * t, lastDropY + (y - lastDropY) * t);
      }
    } else {
      dropAt(x, y);
    }
    lastDropX = x;
    lastDropY = y;
    ensureLoop();
  }

  function onVisibility() {
    if (document.hidden) settle();
  }

  feImage.setAttribute('href', NEUTRAL_MAP);
  feImage.setAttributeNS(XLINK_NS, 'href', NEUTRAL_MAP);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  return function stop() {
    running = false;
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
    settle();
  };
}

const RippleDefs = memo(function RippleDefs({ svgRef }) {
  return (
    <svg
      ref={svgRef}
      className="rf-water-defs"
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
    >
      <filter
        id={FILTER_ID}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="1"
        height="1"
        colorInterpolationFilters="sRGB"
      >
        <feImage
          result="dispMap"
          href={NEUTRAL_MAP}
          xlinkHref={NEUTRAL_MAP}
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="1"
          height="1"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="dispMap"
          scale={DISPLACEMENT_SCALE}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  );
});

export default function WaterRipple({ children }) {
  const hostRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    if (!supportsLiveDisplacement()) return undefined;

    const hoverMql = window.matchMedia(HOVER_QUERY);
    const reduceMql = window.matchMedia(REDUCE_QUERY);
    let stop = function noop() {};

    const sync = () => {
      stop();
      stop = function noop() {};
      if (!hoverMql.matches || reduceMql.matches) return;
      const host = hostRef.current;
      const svg = svgRef.current;
      if (!host || !svg) return;
      stop = startWaterRipple(host, svg);
    };

    sync();
    hoverMql.addEventListener('change', sync);
    reduceMql.addEventListener('change', sync);

    return () => {
      hoverMql.removeEventListener('change', sync);
      reduceMql.removeEventListener('change', sync);
      stop();
    };
  }, []);

  return (
    <>
      <RippleDefs svgRef={svgRef} />
      <div ref={hostRef} className="rf-water-host">
        {children}
      </div>
    </>
  );
}
