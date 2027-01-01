import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import './App.css';
import './microInteractions.css';
import WaterRipple from './components/WaterRipple';
import LegalPage from './LegalPage';
import { markPageSlide, startMicroInteractions } from './microInteractions';
import { CONTACT_EMAIL, LEGAL_NAME, MAILING_ADDRESS, legalCopy } from './legalContent';
import {
  Phone, MessageCircle, Clock, Shield, Zap, DollarSign,
  Wrench, Droplets, ArrowDownCircle, Database,
  AlertTriangle, MapPin, Pause, Play,
  Menu, X, Thermometer, Globe
} from 'lucide-react';

const PHONE = '939-268-8367';
const PHONE_LINK = 'tel:9392688367';
const WHATSAPP_LINK = 'https://wa.me/19392688367';
const HERO_IMAGE = '/images/hero.jpg';
const SITE_ORIGIN = 'https://rapidfixpr.com';
const HOME_TITLE = {
  es: 'RapidFix PR — Plomería de Emergencia en Puerto Rico',
  en: 'RapidFix PR — Emergency Plumbing in Puerto Rico',
};
const HOME_DESCRIPTION = {
  es: 'RapidFix PR — Plomería de emergencia en Puerto Rico. Llegamos en 45 minutos o menos. Licencia #6921. Rápido, confiable y de aquí.',
  en: 'RapidFix PR — Emergency plumbing in Puerto Rico. We arrive in 45 minutes or less. License #6921. Fast, reliable, and from here.',
};
const CANONICAL_PATHS = new Set(['/', '/privacidad', '/privacy', '/terminos', '/terms']);

function normalizePath(pathname) {
  return (pathname || '/').replace(/\/+$/, '') || '/';
}

function pageFromPath(pathname) {
  const path = normalizePath(pathname);
  if (path === '/privacidad' || path === '/privacy') return 'privacy';
  if (path === '/terminos' || path === '/terms') return 'terms';
  return 'home';
}

function defaultLangForPath(pathname) {
  const path = normalizePath(pathname);
  if (path === '/privacy' || path === '/terms') return 'en';
  return 'es';
}

function canonicalHref(pathname) {
  const path = normalizePath(pathname);
  if (!CANONICAL_PATHS.has(path) || path === '/') return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${path}`;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const serviceIcons = [<AlertTriangle />, <Droplets />, <Wrench />, <Thermometer />, <ArrowDownCircle />, <Database />];

const txt = {
  es: {
    nav: { services: 'Servicios', about: 'Sobre Nosotros', contact: 'Contacto', callNow: 'Llama Ahora' },
    hero: {
      overline: 'PLOMERÍA PROFESIONAL — PUERTO RICO',
      h1a: 'CUANDO EL AGUA SUBE,',
      h1b: 'llegamos.',
      sub: 'La respuesta de plomería más rápida de Puerto Rico. 45 minutos o menos, porque tu hogar no puede esperar hasta mañana.',
      cta: `Llama Ahora — ${PHONE}`,
      heroAlt: 'Plomero profesional de RapidFix listo para servir a Puerto Rico',
    },
    trust: ['Servicio en PR', 'Licencia & Seguro', '45 Min Respuesta', 'Precios Transparentes'],
    services: {
      overline: 'NUESTROS SERVICIOS',
      h2: 'EXPERIENCIA',
      h2em: 'Isleña',
      items: [
        { name: 'Emergencias de Plomería', desc: 'Servicio de emergencia de plomería. Llegamos en 45 minutos o menos.' },
        { name: 'Detección de Fugas', desc: 'Tecnología avanzada para encontrar fugas ocultas sin romper paredes ni pisos.' },
        { name: 'Reparación de Tuberías', desc: 'Reparamos y reemplazamos tuberías dañadas por corrosión, edad o impacto de huracanes.' },
        { name: 'Calentadores de Agua', desc: 'Instalación y reparación de calentadores. Agua caliente cuando la necesitas.' },
        { name: 'Destape de Drenajes', desc: 'Desobstrucción profesional de drenajes y líneas de desagüe con equipo especializado.' },
        { name: 'Sistemas de Cisterna', desc: 'Mantenimiento, reparación e instalación de cisternas y bombas de agua.' },
      ],
      imgAlt: 'Herramientas profesionales de plomería sobre superficie de concreto',
    },
    diff: {
      label: 'MINUTOS',
      sublabel: 'O MENOS — GARANTIZADO',
      overline: 'LA DIFERENCIA RAPIDFIX',
      h2: 'RÁPIDO. CONFIABLE.',
      h2em: 'De aquí.',
      p1: 'Garantizamos llegada en 45 minutos para emergencias. No "el mismo día." No "pronto." En 45 minutos, un técnico certificado está en tu puerta.',
      p2: 'Precios transparentes — ves el costo antes de empezar. Sin sorpresas, sin cargos ocultos. Y con experiencia real en los retos únicos de la isla: corrosión por salitre, tuberías antiguas, sistemas de cisterna, y reconstrucción post-huracán.',
      imgAlt: 'Plomero reparando tuberías de cobre en un hogar de Puerto Rico',
    },
    about: {
      overline: 'NUESTRA HISTORIA',
      h2: 'DE AQUÍ.',
      h2em: 'Para aquí.',
      p1: 'No somos una franquicia del mainland. Somos boricuas que entendemos el salitre, las tuberías viejas, y el vecino que necesita ayuda al lado. Nacimos en Puerto Rico, nos formamos aquí, y trabajamos para nuestra comunidad.',
      p2: 'Después del Huracán María, vimos cómo la gente esperaba días — semanas — por reparaciones básicas. Decidimos que ninguna familia en esta isla debería esperar cuando su hogar está en riesgo. Así nació RapidFix.',
      tagline: "Pa' eso estamos. — That's what we're here for.",
      imgAlt: 'Equipo RapidFix frente a su vehículo de servicio en un barrio de Puerto Rico',
    },
    emergency: {
      h2: '¿EMERGENCIA DE PLOMERÍA?',
      sub: 'No esperes. Estamos a 45 minutos.',
    },
    footer: {
      tagline: "Pa' eso estamos.",
      contact: 'CONTACTO',
      areas: 'ÁREAS DE SERVICIO',
      follow: 'SÍGUENOS',
      legal: `© 2026 ${LEGAL_NAME} · Plomería Profesional · Licencia #6921`,
      mailLabel: 'Dirección postal',
      privacy: 'Privacidad',
      terms: 'Términos',
      legalNav: 'Información legal',
    },
    videoPause: 'Pausar',
    videoPlay: 'Reproducir',
    videoPauseLabel: 'Pausar videos de fondo',
    videoPlayLabel: 'Reproducir videos de fondo',
    menuOpen: 'Cerrar menú',
    menuClosed: 'Abrir menú',
    langLabel: 'Cambiar idioma a inglés',
    mobileCta: 'Llama Ahora',
  },
  en: {
    nav: { services: 'Services', about: 'About Us', contact: 'Contact', callNow: 'Call Now' },
    hero: {
      overline: 'PROFESSIONAL PLUMBING — PUERTO RICO',
      h1a: 'WHEN THE WATER RISES,',
      h1b: 'we show up.',
      sub: "Puerto Rico's fastest plumbing response. 45 minutes or less, because your home can't wait until mañana.",
      cta: `Call Now — ${PHONE}`,
      heroAlt: 'RapidFix professional plumber ready to serve Puerto Rico',
    },
    trust: ['Serving Puerto Rico', 'Licensed & Insured', '45 Min Response', 'Transparent Pricing'],
    services: {
      overline: 'OUR SERVICES',
      h2: 'ISLAND-TOUGH',
      h2em: 'Expertise',
      items: [
        { name: 'Emergency Plumbing', desc: 'Emergency plumbing service. We arrive in 45 minutes or less.' },
        { name: 'Leak Detection', desc: 'Advanced technology to find hidden leaks without breaking walls or floors.' },
        { name: 'Pipe Repair', desc: 'We repair and replace pipes damaged by corrosion, age, or hurricane impact.' },
        { name: 'Water Heaters', desc: 'Installation and repair of water heaters. Hot water when you need it.' },
        { name: 'Drain Clearing', desc: 'Professional drain and sewer line clearing with specialized equipment.' },
        { name: 'Cistern Systems', desc: 'Maintenance, repair, and installation of cisterns and water pumps.' },
      ],
      imgAlt: 'Professional plumbing tools on a concrete surface',
    },
    diff: {
      label: 'MINUTES',
      sublabel: 'OR LESS — GUARANTEED',
      overline: 'THE RAPIDFIX DIFFERENCE',
      h2: 'FAST. RELIABLE.',
      h2em: 'From here.',
      p1: 'We guarantee arrival in 45 minutes for emergencies. Not "same day." Not "soon." In 45 minutes, a certified technician is at your door.',
      p2: "Transparent pricing — you see the cost before we start. No surprises, no hidden fees. And with real experience in the island's unique challenges: salt-air corrosion, legacy pipes, cistern systems, and post-hurricane rebuilds.",
      imgAlt: 'Plumber repairing copper pipes in a Puerto Rico home',
    },
    about: {
      overline: 'OUR STORY',
      h2: 'FROM HERE.',
      h2em: 'For here.',
      p1: "We're not a mainland franchise. We're boricuas who understand the salt air, the aging pipes, and the neighbor who needs help next door. Born in Puerto Rico, trained here, working for our community.",
      p2: "After Hurricane María, we saw people waiting days — weeks — for basic repairs. We decided no family on this island should have to wait when their home is at risk. That's how RapidFix was born.",
      tagline: "Pa' eso estamos. — That's what we're here for.",
      imgAlt: 'RapidFix team in front of their service van in a Puerto Rico neighborhood',
    },
    emergency: {
      h2: 'PLUMBING EMERGENCY?',
      sub: "Don't wait. We're 45 minutes away.",
    },
    footer: {
      tagline: "That's what we're here for.",
      contact: 'CONTACT',
      areas: 'SERVICE AREAS',
      follow: 'FOLLOW US',
      legal: `© 2026 ${LEGAL_NAME} · Professional Plumbing · License #6921`,
      mailLabel: 'Mailing address',
      privacy: 'Privacy',
      terms: 'Terms',
      legalNav: 'Legal',
    },
    videoPause: 'Pause',
    videoPlay: 'Play',
    videoPauseLabel: 'Pause background videos',
    videoPlayLabel: 'Play background videos',
    menuOpen: 'Close menu',
    menuClosed: 'Open menu',
    langLabel: 'Switch language to Spanish',
    mobileCta: 'Call Now',
  },
};

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showMobileCta, setShowMobileCta] = useState(false);
  const [lang, setLang] = useState(() => {
    const value = new URLSearchParams(window.location.search).get('lang');
    if (value === 'en' || value === 'es') return value;
    return defaultLangForPath(window.location.pathname);
  });
  const [videosPlaying, setVideosPlaying] = useState(() => !prefersReducedMotion());
  const heroVideoRef = useRef(null);
  const page = pageFromPath(window.location.pathname);

  const T = txt[lang];

  const hrefFor = (path) => {
    if (lang !== 'en') return path;
    const hashAt = path.indexOf('#');
    const hash = hashAt >= 0 ? path.slice(hashAt) : '';
    const base = hashAt >= 0 ? path.slice(0, hashAt) : path;
    const joiner = base.includes('?') ? '&' : '?';
    return `${base}${joiner}lang=en${hash}`;
  };

  const toggleLang = () => {
    const next = lang === 'es' ? 'en' : 'es';
    const url = new URL(window.location.href);
    if (next === defaultLangForPath(url.pathname)) url.searchParams.delete('lang');
    else url.searchParams.set('lang', next);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    setLang(next);
  };

  const toggleVideos = (event) => {
    event.stopPropagation();
    setVideosPlaying((on) => !on);
  };

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    const isLegal = page === 'privacy' || page === 'terms';
    document.title = isLegal ? legalCopy[page][lang].metaTitle : HOME_TITLE[lang];
    if (meta) {
      meta.setAttribute(
        'content',
        isLegal ? legalCopy[page][lang].metaDescription : HOME_DESCRIPTION[lang]
      );
    }
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref(window.location.pathname));
  }, [page, lang]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (mq.matches) setVideosPlaying(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const videos = [heroVideoRef.current].filter(Boolean);
    if (videos.length === 0) return undefined;

    videos.forEach((video) => {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
    });

    if (!videosPlaying) {
      const cleanups = videos.map((video) => {
        video.pause();
        video.autoplay = false;
        const showFrame = () => {
          try {
            if (video.currentTime < 0.05) video.currentTime = 0.05;
          } catch {
            /* Seek can throw before metadata is ready. */
          }
          video.pause();
        };
        if (video.readyState >= 2) showFrame();
        else video.addEventListener('loadeddata', showFrame, { once: true });
        return () => video.removeEventListener('loadeddata', showFrame);
      });
      return () => cleanups.forEach((cleanup) => cleanup());
    }

    const tryPlay = (video) => {
      const pending = video.play();
      if (pending && typeof pending.catch === 'function') pending.catch(() => {});
    };
    const onReady = (event) => tryPlay(event.currentTarget);

    videos.forEach((video) => {
      video.addEventListener('loadedmetadata', onReady);
      video.addEventListener('canplay', onReady);
      tryPlay(video);
    });

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) tryPlay(video);
          else if (!video.paused) video.pause();
        });
      },
      { threshold: 0.1 }
    );
    videos.forEach((video) => visibilityObserver.observe(video));

    const resumeOnInteraction = () => {
      videos.forEach((video) => tryPlay(video));
    };
    document.addEventListener('touchstart', resumeOnInteraction, { once: true, passive: true });
    document.addEventListener('click', resumeOnInteraction, { once: true });

    return () => {
      visibilityObserver.disconnect();
      document.removeEventListener('touchstart', resumeOnInteraction);
      document.removeEventListener('click', resumeOnInteraction);
      videos.forEach((video) => {
        video.removeEventListener('loadedmetadata', onReady);
        video.removeEventListener('canplay', onReady);
      });
    };
  }, [videosPlaying]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      setShowMobileCta(window.scrollY > window.innerHeight * 0.5);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (page !== 'home') return undefined;
    const id = window.location.hash.replace(/^#/, '');
    if (!id) return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [page]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  useLayoutEffect(() => startMicroInteractions(document.querySelector('.rf-app')), [page, lang]);

  const scrollTo = (id) => {
    setMenuOpen(false);
    if (page !== 'home') {
      window.location.assign(hrefFor(`/#${id}`));
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="rf-app">
      {/* Noise texture overlay */}
      <svg className="noise-overlay" aria-hidden="true">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>

      {/* === NAVIGATION === */}
      <header className={`rf-nav ${scrolled || page !== 'home' ? 'scrolled' : ''}`} data-testid="main-nav">
        <div className="nav-inner">
          <button
            className="rf-logo"
            onClick={() => {
              if (page !== 'home') {
                markPageSlide('back');
                window.location.assign(hrefFor('/'));
                return;
              }
              scrollTo('hero');
            }}
            data-testid="logo"
            aria-label="RapidFix Home"
          >
            <span className="logo-rapid">RAPID</span>
            <span className="logo-fix">FIX</span>
          </button>

          <nav className="nav-links" data-testid="nav-links">
            <button onClick={() => scrollTo('servicios')}>{T.nav.services}</button>
            <button onClick={() => scrollTo('diferencia')}>{T.nav.about}</button>
            <button onClick={() => scrollTo('contacto')}>{T.nav.contact}</button>
          </nav>

          <button
            className="lang-toggle"
            onClick={toggleLang}
            data-testid="lang-toggle"
            aria-label={T.langLabel}
          >
            <Globe size={14} />
            <span>{lang === 'es' ? 'EN' : 'ES'}</span>
          </button>

          <a href={PHONE_LINK} className="nav-cta" data-testid="nav-cta-call" data-magnetic="">
            <Phone size={15} /> {T.nav.callNow}
          </a>

          <button
            className={`nav-hamburger ${menuOpen ? 'is-open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="hamburger-menu"
            aria-label={menuOpen ? T.menuOpen : T.menuClosed}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="icon-morph" aria-hidden="true">
              <Menu className="icon-from" size={24} />
              <X className="icon-to" size={24} />
            </span>
          </button>
        </div>
      </header>

      {/* === MOBILE MENU === */}
      <div
        id="mobile-menu"
        className={`mobile-menu-overlay ${menuOpen ? 'open' : ''}`}
        data-testid="mobile-menu"
        inert={!menuOpen ? true : undefined}
      >
        <button
          className="mobile-lang-toggle"
          onClick={() => {
            toggleLang();
            setMenuOpen(false);
          }}
          aria-label={T.langLabel}
          data-testid="mobile-lang-toggle"
        >
          <Globe size={16} /> {lang === 'es' ? 'English' : 'Español'}
        </button>
        <nav>
          <button onClick={() => scrollTo('servicios')}>{T.nav.services}</button>
          <button onClick={() => scrollTo('diferencia')}>{T.nav.about}</button>
          <button onClick={() => scrollTo('contacto')}>{T.nav.contact}</button>
        </nav>
        <a href={PHONE_LINK} className="mobile-menu-cta" data-testid="mobile-menu-cta" data-magnetic="">
          <Phone size={20} /> {T.nav.callNow} — {PHONE}
        </a>
      </div>

      <WaterRipple>
      <div className="page-stage">
      {page === 'home' ? (
      <main>
        {/* === HERO === */}
        <section id="hero" className="hero-section" data-testid="hero-section">
          <div className="hero-bg" aria-hidden="true">
            <video
              ref={heroVideoRef}
              className="hero-video"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4"
              autoPlay={videosPlaying}
              muted
              loop
              playsInline
              preload="auto"
              width="1280"
              height="720"
              disablePictureInPicture
              disableRemotePlayback
            />
            <div className="hero-ripples">
              <span className="ripple r1"></span>
              <span className="ripple r2"></span>
              <span className="ripple r3"></span>
            </div>
            <svg className="hero-pipes" viewBox="0 0 1440 900" fill="none">
              <path d="M-20,750 L180,750 L180,450 L420,450" stroke="rgba(250,250,248,0.06)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="180" cy="450" r="6" fill="rgba(250,250,248,0.06)" />
              <circle cx="420" cy="450" r="6" fill="rgba(250,250,248,0.06)" />
              <path d="M1460,600 L1260,600 L1260,300 L1020,300" stroke="rgba(250,250,248,0.06)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="1260" cy="300" r="6" fill="rgba(250,250,248,0.06)" />
              <circle cx="1020" cy="300" r="6" fill="rgba(250,250,248,0.06)" />
              <path d="M600,920 L600,700 L800,700" stroke="rgba(250,250,248,0.04)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="600" cy="700" r="5" fill="rgba(250,250,248,0.04)" />
              <path d="M-10,200 L120,200 L120,500" stroke="rgba(250,250,248,0.03)" strokeWidth="2" strokeLinecap="round" />
              <path d="M1200,100 L1200,400 L1400,400" stroke="rgba(250,250,248,0.03)" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="hero-split">
            <div className="hero-content">
              <p className="hero-overline stagger-1" data-testid="hero-overline">
                {T.hero.overline}
              </p>
              <h1 className="hero-headline stagger-2" data-testid="hero-headline">
                {T.hero.h1a}<br />
                <em>{T.hero.h1b}</em>
              </h1>
              <p className="hero-sub stagger-3" data-testid="hero-subcopy">
                {T.hero.sub}
              </p>
              <div className="hero-ctas stagger-4">
                <a href={PHONE_LINK} className="btn-flame" data-testid="hero-cta-call" data-magnetic="">
                  <Phone size={18} /> {T.hero.cta}
                </a>
                <a href={WHATSAPP_LINK} className="btn-outline-white" data-testid="hero-cta-whatsapp">
                  <MessageCircle size={18} /> WhatsApp
                </a>
              </div>
            </div>

            <div className="hero-image-wrapper stagger-5" data-testid="hero-image-wrapper">
              <div className="hero-image-frame">
                <img
                  src={HERO_IMAGE}
                  alt={T.hero.heroAlt}
                  className="hero-image"
                  width="1024"
                  height="1024"
                  data-testid="hero-image"
                />
                <div className="hero-image-accent" aria-hidden="true"></div>
              </div>
              <div className="badge-45" data-testid="badge-45">
                <span className="badge-num count-stat" data-count-up="45" aria-label="45">
                  <span className="count-stat-sizer" aria-hidden="true">45</span>
                  <span className="count-stat-value" aria-hidden="true">45</span>
                </span>
                <span className="badge-unit">MIN</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className={`video-control ${videosPlaying ? '' : 'is-paused'}`}
            onClick={toggleVideos}
            aria-pressed={videosPlaying}
            aria-label={videosPlaying ? T.videoPauseLabel : T.videoPlayLabel}
            data-testid="video-control"
          >
            <span className="icon-morph" aria-hidden="true">
              <Pause className="icon-from" size={16} />
              <Play className="icon-to" size={16} />
            </span>
            <span>{videosPlaying ? T.videoPause : T.videoPlay}</span>
          </button>
        </section>

        {/* === TRUST BAR === */}
        <section className="trust-bar" data-testid="trust-bar" aria-label="Trust indicators">
          <div className="trust-inner">
            <div className="trust-item" data-testid="trust-serving-pr">
              <Clock size={20} /><span>{T.trust[0]}</span>
            </div>
            <div className="trust-item" data-testid="trust-license">
              <Shield size={20} /><span>{T.trust[1]}</span>
            </div>
            <div className="trust-item" data-testid="trust-response">
              <Zap size={20} /><span>{T.trust[2]}</span>
            </div>
            <div className="trust-item" data-testid="trust-pricing">
              <DollarSign size={20} /><span>{T.trust[3]}</span>
            </div>
          </div>
        </section>

        {/* === SERVICES === */}
        <section id="servicios" className="services-section" data-testid="services-section">
          <div className="services-hero-img" data-testid="services-hero-image">
            <img
              src="/images/services-tools.jpg"
              alt={T.services.imgAlt}
              className="services-banner-photo"
              width="1024"
              height="1024"
              loading="lazy"
              decoding="async"
            />
            <div className="services-hero-overlay"></div>
          </div>
          <div className="section-container">
            <p className="section-overline reveal">{T.services.overline}</p>
            <h2 className="section-headline reveal">
              {T.services.h2} <em>{T.services.h2em}</em>
            </h2>
            <div className="services-grid">
              {T.services.items.map((s, i) => (
                <div
                  className="service-card reveal"
                  key={i}
                  style={{ transitionDelay: `${i * 0.08}s` }}
                  data-testid={`service-card-${i}`}
                  data-spotlight=""
                >
                  <div className="service-icon">{serviceIcons[i]}</div>
                  <h3 className="service-name">{s.name}</h3>
                  <p className="service-desc">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === THE RAPIDFIX DIFFERENCE === */}
        <section id="diferencia" className="difference-section" data-testid="difference-section">
          <div className="section-container">
            <div className="diff-grid reveal">
              <div className="diff-visual" data-testid="diff-visual">
                <div className="diff-stat" data-testid="diff-stat">
                  <span className="diff-number count-stat" data-count-up="45" aria-label="45">
                    <span className="count-stat-sizer" aria-hidden="true">45</span>
                    <span className="count-stat-value" aria-hidden="true">45</span>
                  </span>
                  <span className="diff-label">{T.diff.label}</span>
                  <span className="diff-sublabel">{T.diff.sublabel}</span>
                </div>
                <img
                  src="/images/service-action.jpg"
                  alt={T.diff.imgAlt}
                  className="diff-photo"
                  width="800"
                  height="800"
                  loading="lazy"
                  decoding="async"
                  data-testid="diff-photo"
                />
              </div>
              <div className="diff-copy">
                <p className="section-overline">{T.diff.overline}</p>
                <h2 className="section-headline">
                  {T.diff.h2} <em>{T.diff.h2em}</em>
                </h2>
                <p className="diff-text">{T.diff.p1}</p>
                <p className="diff-text">{T.diff.p2}</p>
                <a href={PHONE_LINK} className="btn-flame" data-testid="diff-cta-call" data-magnetic="">
                  <Phone size={18} /> {T.nav.callNow}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* === ABOUT === */}
        <section id="nosotros" className="about-section" data-testid="about-section">
          <div className="section-container">
            <div className="about-grid reveal">
              <div className="about-image" data-testid="about-image">
                <img
                  src="/images/about-team.jpg"
                  alt={T.about.imgAlt}
                  className="about-photo"
                  width="800"
                  height="800"
                  loading="lazy"
                  decoding="async"
                  data-testid="about-photo"
                />
              </div>
              <div className="about-copy">
                <p className="section-overline">{T.about.overline}</p>
                <h2 className="section-headline">
                  {T.about.h2} <em>{T.about.h2em}</em>
                </h2>
                <p className="about-text">{T.about.p1}</p>
                <p className="about-text">{T.about.p2}</p>
                <p className="about-text about-tagline">{T.about.tagline}</p>
              </div>
            </div>
          </div>
        </section>

        {/* === EMERGENCY CTA === */}
        <section className="emergency-section" data-testid="emergency-cta">
          <div className="emergency-stripes" aria-hidden="true"></div>
          <div className="emergency-content">
            <h2 className="emergency-headline" data-testid="emergency-headline">
              {T.emergency.h2}
            </h2>
            <p className="emergency-sub">{T.emergency.sub}</p>
            <div className="emergency-ctas">
              <a href={PHONE_LINK} className="btn-white" data-testid="emergency-cta-call" data-magnetic="">
                <Phone size={18} /> {PHONE}
              </a>
              <a href={WHATSAPP_LINK} className="btn-outline-white-on-flame" data-testid="emergency-cta-whatsapp">
                <MessageCircle size={18} /> WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
      ) : (
        <LegalPage kind={page} lang={lang} homeHref={hrefFor('/')} />
      )}

      {/* === FOOTER === */}
      <footer id="contacto" className="rf-footer" data-testid="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="rf-logo footer-logo">
              <span className="logo-rapid" style={{ color: 'var(--rf-white)' }}>RAPID</span>
              <span className="logo-fix" style={{ color: 'var(--rf-sun)' }}>FIX</span>
            </div>
            <p className="footer-tagline">{T.footer.tagline}</p>
          </div>

          <div className="footer-contact" data-testid="footer-contact">
            <h4>{T.footer.contact}</h4>
            <a href={PHONE_LINK}><Phone size={14} /> {PHONE}</a>
            <a href={WHATSAPP_LINK}><MessageCircle size={14} /> WhatsApp</a>
            <a href={`mailto:${CONTACT_EMAIL}`}><MapPin size={14} /> {CONTACT_EMAIL}</a>
            <p className="footer-address">
              <span>{T.footer.mailLabel}</span>
              {MAILING_ADDRESS}
            </p>
          </div>

          <div className="footer-areas" data-testid="footer-areas">
            <h4>{T.footer.areas}</h4>
            <ul>
              <li>San Juan</li>
              <li>Bayamón</li>
              <li>Carolina</li>
              <li>Caguas</li>
              <li>Ponce</li>
              <li>Guaynabo</li>
              <li>Trujillo Alto</li>
              <li>Toa Baja</li>
            </ul>
          </div>

          <div className="footer-social" data-testid="footer-social">
            <h4>{T.footer.follow}</h4>
            <div className="social-links">
              <a href={WHATSAPP_LINK} className="social-expand" aria-label="WhatsApp" data-testid="social-whatsapp">
                <MessageCircle size={20} />
                <span className="social-expand-label" aria-hidden="true">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-legal">
          <nav className="footer-legal-nav" aria-label={T.footer.legalNav}>
            <a href={hrefFor('/privacidad')} data-testid="footer-privacy" onClick={() => markPageSlide('forward')}>{T.footer.privacy}</a>
            <a href={hrefFor('/terminos')} data-testid="footer-terms" onClick={() => markPageSlide('forward')}>{T.footer.terms}</a>
          </nav>
          <p>{T.footer.legal}</p>
        </div>
      </footer>
      </div>
      </WaterRipple>

      {/* === MOBILE STICKY CTA === */}
      <div className={`mobile-sticky-cta ${showMobileCta ? 'show' : ''}`} data-testid="mobile-sticky-cta">
        <a href={PHONE_LINK} className="sticky-call" data-testid="sticky-cta-call" data-magnetic="">
          <Phone size={16} /> {T.mobileCta}
        </a>
        <a href={WHATSAPP_LINK} className="sticky-wa" data-testid="sticky-cta-whatsapp">
          <MessageCircle size={16} /> WhatsApp
        </a>
      </div>
    </div>
  );
}

export default App;
