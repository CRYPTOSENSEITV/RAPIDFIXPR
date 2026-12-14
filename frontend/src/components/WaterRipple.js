import { memo, useEffect, useRef } from 'react';
import './WaterRipple.css';

const FILTER_ID = 'rf-water-ripple';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
// 1×1 sRGB 128,128,128 — a valid feImage source so the filter never requests the page URL.
const NEUTRAL_MAP = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4AWNoaGj4DwAFhAKAfr3l1AAAAABJRU5ErkJggg==';

// Screen pixels per simulation cell. A coarse grid keeps the wavelength
// longer than a letter, so type bends instead of shredding, and the loop stays cheap.
const CELL_PX = 16;
const MIN_COLS = 48;
const MAX_COLS = 140;
const MIN_ROWS = 28;
const MAX_ROWS = 100;

// Peak shift is capped around a dozen pixels: visible rings, readable text.
const DAMPING = 0.95;
const DROP_RADIUS_PX = 72;
const DROP_STRENGTH = 22;
const GRADIENT_GAIN = 2.4;
const MAX_CHANNEL_OFFSET = 56;
const DISPLACEMENT_SCALE = 48;
const IDLE_OFFSET = 2;
const IDLE_FRAMES = 8;
const MAX_STEPS = 220;
const MIN_DROP_DISTANCE_PX = 40;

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

function positiveLength(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n < 1) return null;
  return n;
}

function elementBox(el) {
  if (!el || !el.isConnected) return null;
  const width = positiveLength(el.offsetWidth);
  const height = positiveLength(el.offsetHeight);
  if (width == null || height == null) return null;
  return { width, height };
}

function makeGrid(width, height) {
  const cols = positiveLength(Math.max(MIN_COLS, Math.min(MAX_COLS, Math.round(width / CELL_PX))));
  const rows = positiveLength(Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.round(height / CELL_PX))));
  if (cols == null || rows == null) return null;
  const count = cols * rows;
  return {
    cols,
    rows,
    curr: new Float32Array(count),
    prev: new Float32Array(count),
  };
}

function disturb(grid, u, v, radiusPx, strength, sectionWidth, sectionHeight) {
  const { cols, rows, curr } = grid;
  if (!(sectionWidth >= 1) || !(sectionHeight >= 1)) return;
  const cx = u * (cols - 1);
  const cy = v * (rows - 1);
  if (!Number.isFinite(cx) || !Number.isFinite(cy)) return;
  const rx = Math.max(1.6, radiusPx / (sectionWidth / cols));
  const ry = Math.max(1.6, radiusPx / (sectionHeight / rows));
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
      let value = neighbors * 0.5 - prev[i];
      value *= DAMPING;
      if (value > 140) value = 140;
      else if (value < -140) value = -140;
      prev[i] = value;
      const abs = value < 0 ? -value : value;
      if (abs > maxAbs) maxAbs = abs;
    }
  }

  grid.curr = prev;
  grid.prev = curr;
  return maxAbs;
}

function paintDisplacement(grid, imageData, gain) {
  const { cols, rows, curr } = grid;
  const data = imageData.data;
  let maxOffset = 0;

  for (let y = 0; y < rows; y += 1) {
    const row = y * cols;
    for (let x = 0; x < cols; x += 1) {
      const i = row + x;
      let dx = 0;
      let dy = 0;
      // Two-cell gradient keeps the refraction smooth across the coarse grid.
      if (x > 1 && x < cols - 2) dx = curr[i - 2] - curr[i + 2];
      else if (x > 0 && x < cols - 1) dx = curr[i - 1] - curr[i + 1];
      if (y > 1 && y < rows - 2) dy = curr[i - cols * 2] - curr[i + cols * 2];
      else if (y > 0 && y < rows - 1) dy = curr[i - cols] - curr[i + cols];
      const ox = Math.max(-MAX_CHANNEL_OFFSET, Math.min(MAX_CHANNEL_OFFSET, dx * gain));
      const oy = Math.max(-MAX_CHANNEL_OFFSET, Math.min(MAX_CHANNEL_OFFSET, dy * gain));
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

function uploadMap(canvas, feImage, displacement, frame) {
  const url = canvas.toDataURL('image/png');
  feImage.setAttribute('href', url);
  feImage.setAttributeNS(XLINK_NS, 'href', url);
  // Chrome skips repainting a filter when only the feImage payload changes.
  displacement.setAttribute(
    'scale',
    (frame & 1) === 0 ? String(DISPLACEMENT_SCALE) : String(DISPLACEMENT_SCALE + 0.02),
  );
}

function collectTargets(host) {
  const nodes = host.querySelectorAll('section, footer');
  const targets = [];
  for (let i = 0; i < nodes.length; i += 1) {
    const el = nodes[i];
    const position = window.getComputedStyle(el).position;
    if (position === 'fixed' || position === 'sticky') continue;
    if (el.querySelector('[style*="position: fixed"], [style*="position:fixed"]')) continue;
    targets.push(el);
  }
  return targets;
}

function targetAtPoint(targets, x, y) {
  for (let i = 0; i < targets.length; i += 1) {
    const rect = targets[i].getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return targets[i];
    }
  }
  return null;
}

function hasFixedOrStickyDescendant(el) {
  const nodes = el.querySelectorAll('*');
  for (let i = 0; i < nodes.length; i += 1) {
    const position = window.getComputedStyle(nodes[i]).position;
    if (position === 'fixed' || position === 'sticky') return true;
  }
  return false;
}

/**
 * Full-section cursor ripples, matching the first water-ripple commit.
 * A low-resolution wave is painted into a displacement map and applied to the
 * section under the pointer, so text and images refract. Fixed chrome
 * (nav, sticky bar, menu) stays outside the host and is never filtered.
 * The loop stops when the water is flat.
 */
function startWaterRipple(host, svg) {
  const filter = svg.querySelector('filter');
  const feImage = svg.querySelector('feImage');
  const displacement = svg.querySelector('feDisplacementMap');
  if (!filter || !feImage || !displacement) return function noop() {};

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return function noop() {};

  let targets = collectTargets(host).filter((el) => !hasFixedOrStickyDescendant(el));
  let activeEl = null;
  let grid = null;
  let imageData = null;
  let rafId = 0;
  let frame = 0;
  let steps = 0;
  let idleFrames = 0;
  let lastDropX = -1e6;
  let lastDropY = -1e6;
  let running = true;

  function setBox(el, box) {
    filter.setAttribute('x', '0');
    filter.setAttribute('y', '0');
    filter.setAttribute('width', String(box.width));
    filter.setAttribute('height', String(box.height));
    feImage.setAttribute('x', '0');
    feImage.setAttribute('y', '0');
    feImage.setAttribute('width', String(box.width));
    feImage.setAttribute('height', String(box.height));
    feImage.setAttribute('preserveAspectRatio', 'none');
    return el;
  }

  function ensureSurface(el) {
    if (activeEl === el && grid && imageData) return true;
    const box = elementBox(el);
    const nextGrid = box ? makeGrid(box.width, box.height) : null;
    if (!box || !nextGrid) {
      if (activeEl) activeEl.style.filter = '';
      activeEl = null;
      grid = null;
      imageData = null;
      return false;
    }
    if (activeEl && activeEl !== el) activeEl.style.filter = '';
    try {
      canvas.width = nextGrid.cols;
      canvas.height = nextGrid.rows;
      imageData = ctx.createImageData(nextGrid.cols, nextGrid.rows);
    } catch (canvasError) {
      void canvasError;
      imageData = null;
      grid = null;
      activeEl = null;
      return false;
    }
    setBox(el, box);
    grid = nextGrid;
    activeEl = el;
    idleFrames = 0;
    steps = 0;
    return true;
  }

  function publish() {
    if (!grid || !imageData || !activeEl || !activeEl.isConnected) return 0;
    const box = elementBox(activeEl);
    if (!box) {
      settle();
      return 0;
    }
    setBox(activeEl, box);
    const maxOffset = paintDisplacement(grid, imageData, GRADIENT_GAIN);
    ctx.putImageData(imageData, 0, 0);
    frame += 1;
    uploadMap(canvas, feImage, displacement, frame);
    if (!activeEl.style.filter) {
      activeEl.style.filter = `url(#${FILTER_ID})`;
    }
    return maxOffset;
  }

  function settle() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    idleFrames = 0;
    if (activeEl) activeEl.style.filter = '';
    activeEl = null;
    grid = null;
    imageData = null;
  }

  function tick() {
    rafId = 0;
    if (!running || !grid || !activeEl) return;
    if (document.hidden) {
      settle();
      return;
    }

    try {
      stepWave(grid);
      steps += 1;
      const offset = publish();
      if (!grid || !activeEl) return;
      if (offset <= IDLE_OFFSET) {
        idleFrames += 1;
      } else {
        idleFrames = 0;
      }
      if (idleFrames >= IDLE_FRAMES || steps >= MAX_STEPS) {
        settle();
        return;
      }
    } catch (rippleError) {
      void rippleError;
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
    const el = targetAtPoint(targets, clientX, clientY);
    if (!el) return;
    if (!ensureSurface(el) || !grid) return;
    const rect = el.getBoundingClientRect();
    if (!(rect.width >= 1) || !(rect.height >= 1)) return;
    if (!Number.isFinite(rect.left) || !Number.isFinite(rect.top)) return;
    const u = (clientX - rect.left) / rect.width;
    const v = (clientY - rect.top) / rect.height;
    if (!Number.isFinite(u) || !Number.isFinite(v)) return;
    disturb(grid, u, v, DROP_RADIUS_PX, DROP_STRENGTH, rect.width, rect.height);
    steps = 0;
  }

  function onPointerMove(event) {
    if (!running) return;
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const x = event.clientX;
    const y = event.clientY;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const distance = Math.hypot(x - lastDropX, y - lastDropY);
    if (distance < MIN_DROP_DISTANCE_PX) return;

    if (distance > MIN_DROP_DISTANCE_PX * 4 && lastDropX > -1000) {
      const count = Math.min(6, Math.floor(distance / MIN_DROP_DISTANCE_PX));
      for (let i = 1; i <= count; i += 1) {
        const t = i / count;
        dropAt(lastDropX + (x - lastDropX) * t, lastDropY + (y - lastDropY) * t);
      }
    } else {
      dropAt(x, y);
    }
    lastDropX = x;
    lastDropY = y;
    publish();
    ensureLoop();
  }

  function onResize() {
    targets = collectTargets(host).filter((node) => !hasFixedOrStickyDescendant(node));
  }

  function onVisibility() {
    if (document.hidden) settle();
  }

  feImage.setAttribute('href', NEUTRAL_MAP);
  feImage.setAttributeNS(XLINK_NS, 'href', NEUTRAL_MAP);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);

  return function stop() {
    running = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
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
