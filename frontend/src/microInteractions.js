const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const REDUCE_MOTION = '(prefers-reduced-motion: reduce)';
const SLIDE_KEY = 'rf-page-slide';
const MAGNET_MAX = 8;
const MAGNET_EASE = 0.18;
const COUNT_MS = 1500;

function prefersReducedMotion() {
  return window.matchMedia(REDUCE_MOTION).matches;
}

function hasFinePointer() {
  return window.matchMedia(FINE_POINTER).matches;
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function isLegalPath(pathname) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  return path === '/privacidad' || path === '/privacy' || path === '/terminos' || path === '/terms';
}

export function markPageSlide(direction) {
  try {
    sessionStorage.setItem(SLIDE_KEY, direction);
  } catch {
    /* Private mode can block sessionStorage. */
  }
}

function consumePageSlide() {
  let stored = null;
  try {
    stored = sessionStorage.getItem(SLIDE_KEY);
    sessionStorage.removeItem(SLIDE_KEY);
  } catch {
    stored = null;
  }
  if (stored === 'forward' || stored === 'back') return stored;

  try {
    if (!document.referrer) return null;
    const ref = new URL(document.referrer);
    if (ref.origin !== window.location.origin) return null;
    const fromLegal = isLegalPath(ref.pathname);
    const toLegal = isLegalPath(window.location.pathname);
    if (!fromLegal && toLegal) return 'forward';
    if (fromLegal && !toLegal) return 'back';
  } catch {
    return null;
  }
  return null;
}

function bindCountUp(root) {
  const nodes = [...root.querySelectorAll('[data-count-up]')];
  if (nodes.length === 0) return () => {};

  const reduce = prefersReducedMotion();
  const observers = [];
  const frames = [];

  nodes.forEach((node) => {
    const target = Number(node.getAttribute('data-count-up'));
    const valueEl = node.querySelector('.count-stat-value');
    if (!valueEl || !Number.isFinite(target)) return;

    const showFinal = () => {
      valueEl.textContent = String(target);
    };

    if (reduce) {
      showFinal();
      return;
    }

    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / COUNT_MS);
        valueEl.textContent = String(Math.round(easeOutCubic(t) * target));
        if (t < 1) frames.push(requestAnimationFrame(tick));
        else showFinal();
      };
      valueEl.textContent = '0';
      frames.push(requestAnimationFrame(tick));
    };

    const rect = node.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (inView) {
      run();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    observers.push(observer);
  });

  return () => {
    observers.forEach((observer) => observer.disconnect());
    frames.forEach((id) => cancelAnimationFrame(id));
    nodes.forEach((node) => {
      const target = node.getAttribute('data-count-up');
      const valueEl = node.querySelector('.count-stat-value');
      if (valueEl && target) valueEl.textContent = target;
    });
  };
}

function bindMagnetic(root) {
  if (!hasFinePointer() || prefersReducedMotion()) return () => {};

  const buttons = [...root.querySelectorAll('[data-magnetic]')];
  if (buttons.length === 0) return () => {};

  const state = buttons.map((el) => ({
    el,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    hovering: false,
  }));

  let rafId = 0;
  let running = true;

  const apply = (item) => {
    item.el.style.setProperty('--mag-x', `${item.x.toFixed(2)}px`);
    item.el.style.setProperty('--mag-y', `${item.y.toFixed(2)}px`);
  };

  const tick = () => {
    rafId = 0;
    if (!running) return;
    let moving = false;
    state.forEach((item) => {
      item.x += (item.tx - item.x) * MAGNET_EASE;
      item.y += (item.ty - item.y) * MAGNET_EASE;
      if (Math.abs(item.tx - item.x) < 0.05) item.x = item.tx;
      if (Math.abs(item.ty - item.y) < 0.05) item.y = item.ty;
      apply(item);
      if (item.x !== item.tx || item.y !== item.ty) moving = true;
    });
    if (moving) rafId = requestAnimationFrame(tick);
  };

  const ensureLoop = () => {
    if (!rafId && running) rafId = requestAnimationFrame(tick);
  };

  const onMove = (event) => {
    const item = state.find((entry) => entry.el === event.currentTarget);
    if (!item) return;
    const rect = item.el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy) || 1;
    const pull = Math.min(MAGNET_MAX, dist * 0.18);
    item.tx = (dx / dist) * pull;
    item.ty = (dy / dist) * pull;
    item.hovering = true;
    ensureLoop();
  };

  const onLeave = (event) => {
    const item = state.find((entry) => entry.el === event.currentTarget);
    if (!item) return;
    item.tx = 0;
    item.ty = 0;
    item.hovering = false;
    ensureLoop();
  };

  buttons.forEach((el) => {
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
  });

  return () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    buttons.forEach((el) => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.style.removeProperty('--mag-x');
      el.style.removeProperty('--mag-y');
    });
  };
}

function bindSpotlight(root) {
  if (!hasFinePointer() || prefersReducedMotion()) return () => {};

  const cards = [...root.querySelectorAll('[data-spotlight]')];
  if (cards.length === 0) return () => {};

  const onMove = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  cards.forEach((card) => card.addEventListener('pointermove', onMove));

  return () => {
    cards.forEach((card) => {
      card.removeEventListener('pointermove', onMove);
      card.style.removeProperty('--spot-x');
      card.style.removeProperty('--spot-y');
    });
  };
}

function bindPageSlide() {
  if (prefersReducedMotion()) return () => {};
  const direction = consumePageSlide();
  if (!direction) return () => {};

  const root = document.documentElement;
  root.dataset.slide = direction;
  const clear = () => {
    delete root.dataset.slide;
  };
  const timer = window.setTimeout(clear, 450);
  return () => {
    window.clearTimeout(timer);
    clear();
  };
}

export function startMicroInteractions(root) {
  if (!root) return () => {};
  const cleanups = [
    bindPageSlide(),
    bindCountUp(root),
    bindMagnetic(root),
    bindSpotlight(root),
  ];
  return () => cleanups.forEach((cleanup) => cleanup());
}
