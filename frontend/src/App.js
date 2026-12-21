import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import './App.css';
import WaterRipple from './components/WaterRipple';
import LegalPage from './LegalPage';
import { CONTACT_EMAIL, LEGAL_NAME, MAILING_ADDRESS, legalCopy } from './legalContent';
import {
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
} from './components/ui/accordion';
import {
  Phone, MessageCircle, Clock, Shield, Zap, DollarSign,
  Wrench, Droplets, ArrowDownCircle, Database,
  AlertTriangle, MapPin, Pause, Play, Mail, Check,
  Menu, X, Thermometer, Globe,
} from 'lucide-react';

const PHONE = '939-268-8367';
const PHONE_LINK = 'tel:9392688367';
const WHATSAPP_LINK = 'https://wa.me/19392688367';
const HERO_IMAGE = '/images/hero.jpg';
const HOME_TITLE = 'RapidFix PR';
const HOME_DESCRIPTION = 'RapidFix PR — 24/7 emergency plumbing in Puerto Rico. Fast. Reliable. From here.';
const TOWNS = ['San Juan', 'Bayamón', 'Carolina', 'Caguas', 'Ponce', 'Guaynabo', 'Trujillo Alto', 'Toa Baja'];
const PHOTOS = {
  hero: { src: '/images/hero.jpg', width: 1024, height: 1024 },
  team: { src: '/images/about-team.jpg', width: 900, height: 900 },
  emergency: { src: '/images/service-emergency.jpg', width: 960, height: 720 },
  leaks: { src: '/images/service-leaks.jpg', width: 960, height: 720 },
  pipes: { src: '/images/service-pipes.jpg', width: 960, height: 720 },
  heaters: { src: '/images/service-heaters.jpg', width: 960, height: 720 },
  drains: { src: '/images/service-drains.jpg', width: 960, height: 720 },
  cisterns: { src: '/images/service-cisterns.jpg', width: 960, height: 720 },
  band: { src: '/images/tools-band.jpg', width: 1600, height: 900 },
  areas: { src: '/images/areas-pr.jpg', width: 900, height: 900 },
  process: { src: '/images/process-estimate.jpg', width: 900, height: 1200 },
  faq: { src: '/images/faq-standards.jpg', width: 900, height: 900 },
  how: { src: '/images/pricing-call.jpg', width: 900, height: 1200 },
};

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

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function sectionIds(lang) {
  return lang === 'en'
    ? { home: 'home', about: 'about', services: 'services', process: 'process', work: 'work', faq: 'faq', contact: 'contact' }
    : { home: 'inicio', about: 'nosotros', services: 'servicios', process: 'proceso', work: 'trabajos', faq: 'preguntas', contact: 'contacto' };
}

const HASH_TO_KEY = {
  inicio: 'home', home: 'home', hero: 'home',
  nosotros: 'about', about: 'about',
  servicios: 'services', services: 'services',
  proceso: 'process', process: 'process',
  trabajos: 'work', work: 'work',
  preguntas: 'faq', faq: 'faq',
  contacto: 'contact', contact: 'contact',
};

const serviceIcons = [
  <AlertTriangle key="e" />, <Droplets key="l" />, <Wrench key="p" />,
  <Thermometer key="h" />, <ArrowDownCircle key="d" />, <Database key="c" />,
];
const servicePhotos = [PHOTOS.emergency, PHOTOS.leaks, PHOTOS.pipes, PHOTOS.heaters, PHOTOS.drains, PHOTOS.cisterns];

const txt = {
  es: {
    nav: {
      home: 'Inicio', about: 'Nosotros', services: 'Servicios', process: 'Proceso',
      faq: 'Preguntas', contact: 'Contacto', callNow: 'Llama Ahora',
    },
    utility: {
      emergency: '¿Emergencia de plomería?',
      callNow: 'Llámanos ahora',
      phone: `Llama: ${PHONE}`,
      email: `Escríbenos: ${CONTACT_EMAIL}`,
    },
    hero: {
      overline: 'PLOMERÍA PROFESIONAL — PUERTO RICO',
      h1a: 'CUANDO EL AGUA SUBE,',
      h1b: 'llegamos.',
      sub: 'La respuesta de plomería más rápida de Puerto Rico. 45 minutos o menos, 24/7, porque tu hogar no puede esperar hasta mañana.',
      cta: `Llama Ahora — ${PHONE}`,
      heroAlt: 'Plomero profesional de RapidFix listo para servir a Puerto Rico',
      watermark: 'PLOMERÍA',
      chips: ['24/7 Servicio', 'Licencia #6921 & Seguro', '45 Min Respuesta', 'Precios Transparentes'],
    },
    marquee: ['EMERGENCIAS 24/7', 'DETECCIÓN DE FUGAS', 'TUBERÍAS', 'CALENTADORES', 'DRENAJES', 'CISTERNAS'],
    features: [
      { title: 'Licencia & Seguro', body: 'Licencia #6921 y seguro para trabajar en tu hogar con respaldo claro.' },
      { title: '45 Min Respuesta', body: 'Meta de llegada de 45 minutos o menos en emergencias, 24/7.' },
      { title: 'Precios Transparentes', body: 'Ves el alcance y el precio antes de empezar. Sin cargos ocultos.' },
      { title: '24/7 Servicio', body: 'Servicio de emergencia las 24 horas, cualquier día del año.' },
    ],
    about: {
      overline: 'NUESTRA HISTORIA',
      h2: 'DE AQUÍ.',
      h2em: 'Para aquí.',
      p1: 'No somos una franquicia del mainland. Somos boricuas que entendemos el salitre, las tuberías viejas, y el vecino que necesita ayuda al lado. Nacimos en Puerto Rico, nos formamos aquí, y trabajamos para nuestra comunidad.',
      p2: 'Después del Huracán María, vimos cómo la gente esperaba días — semanas — por reparaciones básicas. Decidimos que ninguna familia en esta isla debería esperar cuando su hogar está en riesgo. Así nació RapidFix.',
      tagline: "Pa' eso estamos. — That's what we're here for.",
      imgAlt: 'Equipo RapidFix frente a su vehículo de servicio en un barrio de Puerto Rico',
      points: [
        { title: 'Precios transparentes', body: 'Ves el costo antes de empezar. Sin sorpresas, sin cargos ocultos.' },
        { title: 'Experiencia isleña', body: 'Salitre, tuberías antiguas, cisternas y trabajo post-huracán.' },
      ],
      tabs: [
        { id: 'mision', label: 'Misión', body: 'Llegar cuando el agua sube. Atendemos a familias y negocios de Puerto Rico con plomería clara, local y lista para emergencias.' },
        { id: 'historia', label: 'Historia', body: 'Después del Huracán María vimos esperas de días y semanas. RapidFix nació para que ninguna familia en esta isla tenga que esperar cuando su hogar está en riesgo.' },
        { id: 'promesa', label: "Pa' Eso Estamos", body: "Pa' eso estamos. Estimado antes de empezar, trabajo según ese estimado escrito, y trato de vecino." },
      ],
      contact: 'Contáctanos',
    },
    services: {
      overline: 'NUESTROS SERVICIOS',
      h2: 'Servicios de Plomería en Puerto Rico',
      request: 'Solicitar Servicio',
      items: [
        { name: 'Emergencias 24/7', desc: 'Servicio de emergencia las 24 horas. Llegamos en 45 minutos o menos, cualquier día del año.', alt: 'Plomero cerrando la llave de paso bajo un fregadero con una fuga de noche' },
        { name: 'Detección de Fugas', desc: 'Tecnología avanzada para encontrar fugas ocultas sin romper paredes ni pisos.', alt: 'Plomero detectando una fuga oculta con un detector acústico en una pared de azulejos' },
        { name: 'Reparación de Tuberías', desc: 'Reparamos y reemplazamos tuberías dañadas por corrosión, edad o impacto de huracanes.', alt: 'Manos de plomero soldando tuberías de cobre nuevas' },
        { name: 'Calentadores de Agua', desc: 'Instalación y reparación de calentadores. Agua caliente cuando la necesitas.', alt: 'Plomero revisando un calentador de agua sin tanque instalado en la pared' },
        { name: 'Destape de Drenajes', desc: 'Desobstrucción profesional de drenajes y líneas de desagüe con equipo especializado.', alt: 'Plomero destapando el drenaje de un fregadero con una máquina de serpiente' },
        { name: 'Sistemas de Cisterna', desc: 'Mantenimiento, reparación e instalación de cisternas y bombas de agua.', alt: 'Cisterna de agua residencial con bomba de presión en un techo en Puerto Rico' },
      ],
    },
    stats: [
      { value: '24/7', label: 'Emergencias' },
      { value: '45 MIN', label: 'Respuesta meta' },
      { value: '#6921', label: 'Licencia PR' },
      { value: 'PR', label: 'De Aquí, Para Aquí' },
    ],
    areas: {
      overline: 'ÁREAS DE SERVICIO',
      h2: 'RÁPIDO. CONFIABLE.',
      h2em: 'De aquí.',
      p: 'Cubrimos el área metro y pueblos cercanos. Si tu pueblo no aparece, llama o escribe: te confirmamos si podemos llegar.',
      imgAlt: 'Plomero de RapidFix llegando a la entrada de un hogar en Puerto Rico con su bolsa de herramientas',
    },
    process: {
      watermark: 'PROCESO',
      overline: 'CÓMO LLEGAMOS',
      h2: 'Tres pasos.',
      h2em: 'Claros.',
      imgAlt: 'Plomero explicando un estimado escrito a una clienta en su cocina',
      steps: [
        { num: '01', title: 'Llamas o escribes por WhatsApp', body: 'Nos cuentas qué pasa. Coordinamos la visita por teléfono o WhatsApp.' },
        { num: '02', title: 'Estimado antes de empezar', body: 'Ves el alcance y el precio antes de que empiece el trabajo.' },
        { num: '03', title: 'Trabajo hecho y garantizado según el estimado escrito', body: 'Hacemos el trabajo acordado. La garantía de mano de obra es la del estimado escrito.' },
      ],
    },
    work: {
      overline: 'LO QUE RESOLVEMOS',
      h2: 'Trabajo Real en Puerto Rico',
      filters: [
        { id: 'all', label: 'Todos' },
        { id: 'emergencias', label: 'Emergencias' },
        { id: 'tuberias', label: 'Tuberías' },
        { id: 'equipo', label: 'Equipo' },
      ],
      items: [
        { photo: PHOTOS.emergency, cat: 'emergencias', label: 'Emergencias 24/7', alt: 'Plomero cerrando la llave de paso bajo un fregadero con una fuga de noche' },
        { photo: PHOTOS.pipes, cat: 'tuberias', label: 'Reparación de tuberías', alt: 'Manos de plomero soldando tuberías de cobre nuevas' },
        { photo: PHOTOS.band, cat: 'equipo', label: 'Equipo de plomería', alt: 'Herramientas profesionales de plomería sobre superficie de concreto' },
        { photo: PHOTOS.team, cat: 'equipo', label: 'Equipo RapidFix', alt: 'Equipo RapidFix frente a su vehículo de servicio en un barrio de Puerto Rico' },
      ],
    },
    faq: {
      watermark: 'PREGUNTAS',
      overline: 'PREGUNTAS FRECUENTES',
      h2: 'Respuestas claras.',
      imgAlt: 'Revisión final de un grifo nuevo y las llaves de paso bajo el fregadero',
      standardsTitle: 'Estándares verificados',
      standards: [
        'Licencia #6921',
        'Asegurado',
        'Estimado antes de empezar',
        'Cancelación gratis antes de despacho',
        'Garantía de mano de obra según el estimado escrito',
      ],
      items: [
        { q: '¿Dan estimado antes de empezar?', a: 'Sí. Te damos un estimado antes de hacer el trabajo. Ves el alcance y el precio antes de empezar.' },
        { q: '¿Puedo cancelar si cambio de opinión?', a: 'Si cancelas antes de que un técnico salga para tu casa, no hay cargo. El trabajo ya hecho se cobra.' },
        { q: '¿Tienen licencia y seguro?', a: `Sí. ${LEGAL_NAME} trabaja con Licencia #6921 y seguro.` },
        { q: '¿Cómo funciona la llegada en 45 minutos?', a: `La llegada en 45 minutos es una meta. No es una garantía, salvo que ${LEGAL_NAME} la confirme por escrito.` },
        { q: '¿Cómo los contacto y recogen datos en la web?', a: 'El contacto es por llamada, WhatsApp o email. Este sitio no tiene formularios y no recoge datos personales a través de formularios.' },
      ],
    },
    townsBand: 'SIRVIENDO A PUERTO RICO',
    how: {
      overline: 'CÓMO TRABAJAMOS',
      h2: 'Claridad Desde el Primer Minuto',
      cards: [
        {
          title: 'Estimado Claro',
          items: ['Estimado antes de iniciar', 'Ves alcance y precio primero', 'Sin cargos ocultos'],
          cta: 'call',
        },
        {
          title: 'Sin Sorpresas',
          items: ['Cancelación gratis antes de despacho', 'El trabajo realizado se factura', 'Garantía de mano de obra según estimado escrito'],
          cta: 'whatsapp',
        },
      ],
      imgAlt: 'Plomero de RapidFix hablando por teléfono junto a tuberías y herramientas organizadas',
    },
    contact: {
      h2: '¿EMERGENCIA DE PLOMERÍA?',
      sub: 'No esperes. Estamos listos para ayudarte.',
      emailLabel: 'Email',
      phoneLabel: 'Línea Directa',
      actionTitle: 'Habla con RapidFix',
      actionBody: 'Este sitio no tiene formularios. Llámanos, escríbenos por WhatsApp o envía un correo.',
      call: 'Llamar',
      mail: 'Email',
      mailLabel: 'Dirección postal',
      mapTitle: 'Cobertura en Puerto Rico',
    },
    footer: {
      tagline: "Pa' eso estamos.",
      contact: 'CONTACTO',
      areas: 'ÁREAS DE SERVICIO',
      links: 'ENLACES',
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
    whatsapp: 'WhatsApp',
  },
  en: {
    nav: {
      home: 'Home', about: 'About', services: 'Services', process: 'Process',
      faq: 'FAQ', contact: 'Contact', callNow: 'Call Now',
    },
    utility: {
      emergency: 'Plumbing emergency?',
      callNow: 'Call us now',
      phone: `Call: ${PHONE}`,
      email: `Email us: ${CONTACT_EMAIL}`,
    },
    hero: {
      overline: 'PROFESSIONAL PLUMBING — PUERTO RICO',
      h1a: 'WHEN THE WATER RISES,',
      h1b: 'we show up.',
      sub: "Puerto Rico's fastest plumbing response. 45 minutes or less, 24/7, because your home can't wait until mañana.",
      cta: `Call Now — ${PHONE}`,
      heroAlt: 'RapidFix professional plumber ready to serve Puerto Rico',
      watermark: 'PLUMBING',
      chips: ['24/7 Service', 'License #6921 & Insured', '45 Min Response', 'Transparent Pricing'],
    },
    marquee: ['24/7 EMERGENCIES', 'LEAK DETECTION', 'PIPES', 'WATER HEATERS', 'DRAINS', 'CISTERNS'],
    features: [
      { title: 'Licensed & Insured', body: 'License #6921 and insurance coverage for work in your home.' },
      { title: '45 Min Response', body: 'A 45-minute arrival goal for emergencies, 24/7.' },
      { title: 'Transparent Pricing', body: 'You see the scope and the price before work starts. No hidden fees.' },
      { title: '24/7 Service', body: 'Emergency service around the clock, any day of the year.' },
    ],
    about: {
      overline: 'OUR STORY',
      h2: 'FROM HERE.',
      h2em: 'For here.',
      p1: "We're not a mainland franchise. We're boricuas who understand the salt air, the aging pipes, and the neighbor who needs help next door. Born in Puerto Rico, trained here, working for our community.",
      p2: "After Hurricane María, we saw people waiting days — weeks — for basic repairs. We decided no family on this island should have to wait when their home is at risk. That's how RapidFix was born.",
      tagline: "Pa' eso estamos. — That's what we're here for.",
      imgAlt: 'RapidFix team in front of their service van in a Puerto Rico neighborhood',
      points: [
        { title: 'Transparent pricing', body: 'You see the cost before we start. No surprises, no hidden fees.' },
        { title: 'Island experience', body: 'Salt air, legacy pipes, cisterns, and post-hurricane work.' },
      ],
      tabs: [
        { id: 'mision', label: 'Mission', body: 'Show up when the water rises. We serve Puerto Rico homes and businesses with clear, local plumbing that is ready for emergencies.' },
        { id: 'historia', label: 'Story', body: 'After Hurricane María we saw waits of days and weeks. RapidFix started so no family on this island has to wait when their home is at risk.' },
        { id: 'promesa', label: 'Our Promise', body: "Pa' eso estamos. Estimate before work starts, work per that written estimate, and neighbor-level care." },
      ],
      contact: 'Contact Us',
    },
    services: {
      overline: 'OUR SERVICES',
      h2: 'Plumbing Services in Puerto Rico',
      request: 'Request Service',
      items: [
        { name: '24/7 Emergencies', desc: 'Round-the-clock emergency service. We arrive in 45 minutes or less, any day of the year.', alt: 'Plumber shutting off the valve under a sink with a leak at night' },
        { name: 'Leak Detection', desc: 'Advanced technology to find hidden leaks without breaking walls or floors.', alt: 'Plumber locating a hidden leak with an acoustic detector on a tiled wall' },
        { name: 'Pipe Repair', desc: 'We repair and replace pipes damaged by corrosion, age, or hurricane impact.', alt: "Plumber's hands soldering new copper pipes" },
        { name: 'Water Heaters', desc: 'Installation and repair of water heaters. Hot water when you need it.', alt: 'Plumber servicing a wall-mounted tankless water heater' },
        { name: 'Drain Clearing', desc: 'Professional drain and sewer line clearing with specialized equipment.', alt: 'Plumber clearing a kitchen sink drain with a drain snake machine' },
        { name: 'Cistern Systems', desc: 'Maintenance, repair, and installation of cisterns and water pumps.', alt: 'Residential water cistern with pressure pump on a rooftop in Puerto Rico' },
      ],
    },
    stats: [
      { value: '24/7', label: 'Emergency Service' },
      { value: '45 MIN', label: 'Response Goal' },
      { value: '#6921', label: 'PR License' },
      { value: 'PR', label: 'Island-Wide Expertise' },
    ],
    areas: {
      overline: 'SERVICE AREAS',
      h2: 'FAST. RELIABLE.',
      h2em: 'From here.',
      p: 'We cover the metro area and nearby towns. If your town is not listed, call or write: we will confirm whether we can get there.',
      imgAlt: 'RapidFix plumber arriving at a Puerto Rico home entrance with his tool bag',
    },
    process: {
      watermark: 'PROCESS',
      overline: 'HOW WE ARRIVE',
      h2: 'Three steps.',
      h2em: 'Clear.',
      imgAlt: 'Plumber explaining a written estimate to a customer in her kitchen',
      steps: [
        { num: '01', title: 'Call or WhatsApp', body: 'Tell us what is happening. We coordinate the visit by phone or WhatsApp.' },
        { num: '02', title: 'Estimate before work starts', body: 'You see the scope and the price before the work begins.' },
        { num: '03', title: 'Work done, workmanship guarantee per written estimate', body: 'We complete the agreed work. The workmanship guarantee is the one in the written estimate.' },
      ],
    },
    work: {
      overline: 'WHAT WE SOLVE',
      h2: 'Real Work in Puerto Rico',
      filters: [
        { id: 'all', label: 'All' },
        { id: 'emergencias', label: 'Emergencies' },
        { id: 'tuberias', label: 'Pipes' },
        { id: 'equipo', label: 'Equipment' },
      ],
      items: [
        { photo: PHOTOS.emergency, cat: 'emergencias', label: '24/7 Emergencies', alt: 'Plumber shutting off the valve under a sink with a leak at night' },
        { photo: PHOTOS.pipes, cat: 'tuberias', label: 'Pipe repair', alt: "Plumber's hands soldering new copper pipes" },
        { photo: PHOTOS.band, cat: 'equipo', label: 'Plumbing equipment', alt: 'Professional plumbing tools on a concrete surface' },
        { photo: PHOTOS.team, cat: 'equipo', label: 'RapidFix team', alt: 'RapidFix team in front of their service van in a Puerto Rico neighborhood' },
      ],
    },
    faq: {
      watermark: 'FAQ',
      overline: 'FREQUENTLY ASKED QUESTIONS',
      h2: 'Clear answers.',
      imgAlt: 'Final check of a new faucet and the shutoff valves under the sink',
      standardsTitle: 'Verified standards',
      standards: [
        'License #6921',
        'Insured',
        'Estimate before work starts',
        'Free cancellation before dispatch',
        'Workmanship guarantee per the written estimate',
      ],
      items: [
        { q: 'Do you give an estimate before starting?', a: 'Yes. We give you an estimate before the work starts. You see the scope and the price before we begin.' },
        { q: 'Can I cancel if I change my mind?', a: 'If you cancel before a technician is dispatched, there is no charge. Work already done is billed.' },
        { q: 'Are you licensed and insured?', a: `Yes. ${LEGAL_NAME} works with License #6921 and insurance.` },
        { q: 'How does the 45-minute arrival work?', a: `Arrival in 45 minutes is a goal. It is not a guarantee unless ${LEGAL_NAME} confirms it in writing.` },
        { q: 'How do I contact you, and does the website collect data?', a: 'Contact is by phone, WhatsApp, or email. This site has no forms and does not collect personal data through forms.' },
      ],
    },
    townsBand: 'SERVING PUERTO RICO',
    how: {
      overline: 'HOW WE WORK',
      h2: 'Clarity From the First Minute',
      cards: [
        {
          title: 'Clear Estimate',
          items: ['Estimate before work starts', 'You see scope and price first', 'No hidden charges'],
          cta: 'call',
        },
        {
          title: 'No Surprises',
          items: ['Free cancellation before dispatch', 'Completed work is billed', 'Workmanship guarantee per the written estimate'],
          cta: 'whatsapp',
        },
      ],
      imgAlt: 'RapidFix plumber on the phone beside organized pipes and tools',
    },
    contact: {
      h2: 'PLUMBING EMERGENCY?',
      sub: "Don't wait. We are ready to help.",
      emailLabel: 'Email',
      phoneLabel: 'Direct Line',
      actionTitle: 'Talk to RapidFix',
      actionBody: 'This site has no forms. Call us, write on WhatsApp, or send an email.',
      call: 'Call',
      mail: 'Email',
      mailLabel: 'Mailing address',
      mapTitle: 'Coverage in Puerto Rico',
    },
    footer: {
      tagline: "That's what we're here for.",
      contact: 'CONTACT',
      areas: 'SERVICE AREAS',
      links: 'LINKS',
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
    whatsapp: 'WhatsApp',
  },
};

function Arrow() {
  return <span className="btn-arrow" aria-hidden="true">↗</span>;
}

function Eyebrow({ children, light }) {
  return (
    <p className={`rf-eyebrow ${light ? 'is-light' : ''}`}>
      <span className="rf-eyebrow-mark" aria-hidden="true">○</span>
      <span>{children}</span>
      <span className="rf-eyebrow-rule" aria-hidden="true" />
    </p>
  );
}

function Marquee({ items, sun }) {
  const row = items.map((item) => (
    <span className="marquee-item" key={item}>
      {item}
      <span className={`marquee-sep ${sun ? 'is-sun' : ''}`} aria-hidden="true">✳</span>
    </span>
  ));
  return (
    <div className="marquee" aria-hidden={false}>
      <div className="marquee-track">
        <div className="marquee-group">{row}</div>
        <div className="marquee-group" aria-hidden="true">{row}</div>
      </div>
    </div>
  );
}

function PuertoRicoMap({ title }) {
  return (
    <svg className="pr-map" viewBox="0 0 640 280" role="img" aria-label={title}>
      <rect width="640" height="280" fill="#0D3B4F" />
      <path
        d="M78 148c18-38 52-62 96-70 28-5 48 6 74 4 22-2 38-16 62-14 30 3 48 22 78 24 26 2 46-12 72-8 28 4 48 24 70 28 18 3 36-6 50 4 16 12 18 34 8 50-12 18-36 22-56 28-28 8-46 28-76 32-34 4-58-16-90-14-28 2-46 20-74 18-32-2-50-24-80-28-26-4-50 8-74 2-24-6-40-28-60-46z"
        fill="#0A5E73"
      />
      <circle cx="168" cy="132" r="6" fill="#F5A623" />
      <circle cx="214" cy="126" r="5" fill="#FAFAF8" />
      <circle cx="248" cy="138" r="5" fill="#FAFAF8" />
      <circle cx="292" cy="150" r="5" fill="#FAFAF8" />
      <circle cx="338" cy="168" r="5" fill="#FAFAF8" />
      <circle cx="196" cy="118" r="5" fill="#FAFAF8" />
      <circle cx="230" cy="112" r="5" fill="#FAFAF8" />
      <circle cx="176" cy="150" r="5" fill="#FAFAF8" />
    </svg>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showMobileCta, setShowMobileCta] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [aboutTab, setAboutTab] = useState('mision');
  const [workFilter, setWorkFilter] = useState('all');
  const [lang, setLang] = useState(() => {
    const value = new URLSearchParams(window.location.search).get('lang');
    if (value === 'en' || value === 'es') return value;
    return defaultLangForPath(window.location.pathname);
  });
  const [videosPlaying, setVideosPlaying] = useState(() => !prefersReducedMotion());
  const heroVideoRef = useRef(null);
  const page = pageFromPath(window.location.pathname);

  const T = txt[lang];
  const ids = sectionIds(lang);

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
    const hashKey = HASH_TO_KEY[url.hash.replace(/^#/, '')];
    if (hashKey) url.hash = sectionIds(next)[hashKey];
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    setLang(next);
    setMenuOpen(false);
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
    document.title = isLegal ? legalCopy[page][lang].metaTitle : HOME_TITLE;
    if (meta) {
      meta.setAttribute('content', isLegal ? legalCopy[page][lang].metaDescription : HOME_DESCRIPTION);
    }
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
      setScrolled(window.scrollY > 40);
      setShowMobileCta(window.scrollY > window.innerHeight * 0.5);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const reduce = prefersReducedMotion();
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => {
      if (reduce) el.classList.add('visible');
      else observer.observe(el);
    });

    const updateActive = () => {
      const marker = window.scrollY + 140;
      let current = 'home';
      document.querySelectorAll('[data-nav]').forEach((el) => {
        if (el.offsetTop <= marker) current = el.dataset.nav;
      });
      setActiveSection(current);
    };
    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();

    const syncCoveredButtons = () => {
      const cards = [...document.querySelectorAll('.service-pin')];
      cards.forEach((card, index) => {
        const button = card.querySelector('.service-pin-copy .btn-flame');
        const next = cards[index + 1];
        if (!button) return;
        if (!next || window.innerWidth < 1100 || prefersReducedMotion()) {
          button.classList.remove('is-covered');
          return;
        }
        const buttonBox = button.getBoundingClientRect();
        const nextTop = next.getBoundingClientRect().top;
        button.classList.toggle('is-covered', nextTop < buttonBox.bottom - 1);
      });
    };
    window.addEventListener('scroll', syncCoveredButtons, { passive: true });
    window.addEventListener('resize', syncCoveredButtons);
    syncCoveredButtons();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('scroll', syncCoveredButtons);
      window.removeEventListener('resize', syncCoveredButtons);
      observer.disconnect();
    };
  }, [page, lang]);

  useEffect(() => {
    if (page !== 'home') return undefined;
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return undefined;
    const key = HASH_TO_KEY[raw];
    const id = key ? sectionIds(lang)[key] : raw;
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [page, lang]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const scrollTo = (id) => {
    setMenuOpen(false);
    if (page !== 'home') {
      window.location.assign(hrefFor(`/#${id}`));
      return;
    }
    const reduce = prefersReducedMotion();
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  const navItems = [
    { key: 'home', id: ids.home, label: T.nav.home },
    { key: 'about', id: ids.about, label: T.nav.about },
    { key: 'services', id: ids.services, label: T.nav.services },
    { key: 'process', id: ids.process, label: T.nav.process },
    { key: 'faq', id: ids.faq, label: T.nav.faq },
    { key: 'contact', id: ids.contact, label: T.nav.contact },
  ];

  const visibleWork = T.work.items.filter((item) => workFilter === 'all' || item.cat === workFilter);
  const activeTab = T.about.tabs.find((tab) => tab.id === aboutTab) || T.about.tabs[0];

  return (
    <div className="rf-app">
      <svg className="noise-overlay" aria-hidden="true">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>

      <div className="utility-bar" data-testid="utility-bar">
        <div className="utility-inner">
          <p className="utility-left">
            <AlertTriangle size={14} aria-hidden="true" />
            <span>{T.utility.emergency}</span>
            <a href={PHONE_LINK}>{T.utility.callNow}</a>
          </p>
          <p className="utility-right">
            <a href={PHONE_LINK}><Phone size={13} aria-hidden="true" /> {T.utility.phone}</a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="utility-mail"><Mail size={13} aria-hidden="true" /> {T.utility.email}</a>
          </p>
        </div>
      </div>

      <header className={`rf-nav ${scrolled || page !== 'home' || menuOpen ? 'scrolled' : ''}`} data-testid="main-nav">
        <div className="nav-inner">
          <button
            className="rf-logo"
            onClick={() => {
              if (page !== 'home') {
                window.location.assign(hrefFor('/'));
                return;
              }
              scrollTo(ids.home);
            }}
            data-testid="logo"
            aria-label="RapidFix Home"
          >
            <span className="logo-rapid">RAPID</span>
            <span className="logo-fix">FIX</span>
          </button>

          <nav className="nav-links" data-testid="nav-links">
            {navItems.map((item) => (
              <a
                key={item.key}
                href={page === 'home' ? `#${item.id}` : hrefFor(`/#${item.id}`)}
                className={activeSection === item.key ? 'is-active' : ''}
                onClick={(event) => {
                  if (page !== 'home') return;
                  event.preventDefault();
                  scrollTo(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              className="lang-toggle"
              onClick={toggleLang}
              data-testid="lang-toggle"
              aria-label={T.langLabel}
            >
              <Globe size={14} />
              <span>{lang === 'es' ? 'EN' : 'ES'}</span>
            </button>

            <a href={PHONE_LINK} className="nav-cta" data-testid="nav-cta-call">
              {T.nav.callNow} <Arrow />
            </a>

            <button
              className="nav-hamburger"
              onClick={() => setMenuOpen(!menuOpen)}
              data-testid="hamburger-menu"
              aria-label={menuOpen ? T.menuOpen : T.menuClosed}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu-overlay ${menuOpen ? 'open' : ''}`}
        data-testid="mobile-menu"
        inert={!menuOpen ? true : undefined}
      >
        <button
          className="mobile-lang-toggle"
          onClick={toggleLang}
          aria-label={T.langLabel}
          data-testid="mobile-lang-toggle"
        >
          <Globe size={16} /> {lang === 'es' ? 'English' : 'Español'}
        </button>
        <nav>
          {navItems.map((item) => (
            <a
              key={item.key}
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollTo(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a href={PHONE_LINK} className="mobile-menu-cta" data-testid="mobile-menu-cta">
          <Phone size={20} /> {T.nav.callNow} — {PHONE}
        </a>
        <a href={WHATSAPP_LINK} className="mobile-menu-link">
          <MessageCircle size={18} /> {T.whatsapp}
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mobile-menu-link">
          <Mail size={18} /> {CONTACT_EMAIL}
        </a>
      </div>

      <WaterRipple>
      {page === 'home' ? (
      <main>
        <section id={ids.home} className="hero-section" data-nav="home" data-testid="hero-section">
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
            <div className="hero-gradient" />
            <div className="hero-ripples">
              <span className="ripple r1"></span>
              <span className="ripple r2"></span>
              <span className="ripple r3"></span>
            </div>
          </div>
          <p className="hero-watermark" aria-hidden="true">{T.hero.watermark}</p>

          <div className="hero-split">
            <div className="hero-content">
              <p className="hero-overline stagger-1" data-testid="hero-overline">{T.hero.overline}</p>
              <h1 className="hero-headline stagger-2" data-testid="hero-headline">
                {T.hero.h1a}<br />
                <em>{T.hero.h1b}</em>
              </h1>
              <p className="hero-sub stagger-3" data-testid="hero-subcopy">{T.hero.sub}</p>
              <ul className="hero-chips stagger-4">
                {T.hero.chips.map((chip) => <li key={chip}>{chip}</li>)}
              </ul>
              <div className="hero-ctas stagger-4">
                <a href={PHONE_LINK} className="btn-flame" data-testid="hero-cta-call">
                  <Phone size={18} /> {T.hero.cta} <Arrow />
                </a>
                <a href={WHATSAPP_LINK} className="btn-outline-white" data-testid="hero-cta-whatsapp">
                  <MessageCircle size={18} /> WhatsApp <Arrow />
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
              </div>
            </div>
          </div>
          <button
            type="button"
            className="video-control"
            onClick={toggleVideos}
            aria-pressed={videosPlaying}
            aria-label={videosPlaying ? T.videoPauseLabel : T.videoPlayLabel}
            data-testid="video-control"
          >
            {videosPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span>{videosPlaying ? T.videoPause : T.videoPlay}</span>
          </button>
        </section>

        <section className="marquee-band" data-testid="services-marquee" aria-label={T.services.overline}>
          <Marquee items={T.marquee} sun />
        </section>

        <section className="feature-strip" data-testid="trust-bar" aria-label="Trust indicators">
          <div className="section-container feature-grid">
            {T.features.map((feature, i) => {
              const Icon = [Shield, Zap, DollarSign, Clock][i];
              return (
                <article className="feature-card" key={feature.title}>
                  <Icon className="feature-icon" size={28} strokeWidth={1.6} />
                  <h2>{feature.title}</h2>
                  <span className="feature-rule" aria-hidden="true" />
                  <p>{feature.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id={ids.about} className="about-section" data-nav="about" data-testid="about-section">
          <div className="section-container about-grid">
            <div className="about-image">
              <img
                src={PHOTOS.team.src}
                alt={T.about.imgAlt}
                width={PHOTOS.team.width}
                height={PHOTOS.team.height}
                className="about-photo"
              />
            </div>
            <div className="about-copy">
              <Eyebrow>{T.about.overline}</Eyebrow>
              <h2 className="section-headline">{T.about.h2} <em>{T.about.h2em}</em></h2>
              <span className="short-rule" aria-hidden="true" />
              <p className="about-text">{T.about.p1}</p>
              <p className="about-text">{T.about.p2}</p>
              <div className="about-points">
                {T.about.points.map((point) => (
                  <div className="about-point" key={point.title}>
                    <Check size={18} />
                    <div>
                      <h3>{point.title}</h3>
                      <p>{point.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="about-tabs">
              <div className="tab-list" role="tablist" aria-label={T.about.overline}>
                {T.about.tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={aboutTab === tab.id}
                    className={aboutTab === tab.id ? 'is-active' : ''}
                    onClick={() => setAboutTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="tab-panel" role="tabpanel">
                <p>{activeTab.body}</p>
                <a
                  href={`#${ids.contact}`}
                  className="btn-flame"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollTo(ids.contact);
                  }}
                >
                  {T.about.contact} <Arrow />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id={ids.services} className="services-section" data-nav="services" data-testid="services-section">
          <div className="section-container">
            <div className="services-head">
              <div>
                <Eyebrow>{T.services.overline}</Eyebrow>
                <h2 className="section-headline">{T.services.h2}</h2>
              </div>
              <a href={PHONE_LINK} className="btn-flame services-call">{T.nav.callNow} <Arrow /></a>
            </div>
            <div className="service-stack">
              {T.services.items.map((item, i) => (
                <article
                  className="service-pin"
                  key={item.name}
                  style={{ '--pin-index': i }}
                  data-testid={`service-card-${i}`}
                >
                  <div className="service-pin-copy">
                    <span className="service-num">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{item.name}</h3>
                    <div className="service-icon">{serviceIcons[i]}</div>
                    <p>{item.desc}</p>
                    <a href={PHONE_LINK} className="btn-flame">{T.services.request} <Arrow /></a>
                  </div>
                  <div className="service-pin-photo">
                    <img
                      src={servicePhotos[i].src}
                      alt={item.alt}
                      width={servicePhotos[i].width}
                      height={servicePhotos[i].height}
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="visual-stats" data-testid="stats-section">
          <div className="visual-band">
            <img
              src={PHOTOS.band.src}
              alt={lang === 'es' ? 'Herramientas profesionales de plomería sobre superficie de concreto' : 'Professional plumbing tools on a concrete surface'}
              width={PHOTOS.band.width}
              height={PHOTOS.band.height}
            />
          </div>
          <div className="section-container stats-row">
            {T.stats.map((stat, i) => {
              const Icon = [Clock, Zap, Shield, MapPin][i];
              return (
                <article className={`stat-card ${i % 2 === 1 ? 'is-low' : ''}`} key={stat.label}>
                  <Icon size={26} />
                  <p className="stat-value">{stat.value}</p>
                  <p className="stat-label">{stat.label}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="areas-section" data-testid="areas-section">
          <div className="section-container areas-grid">
            <div>
              <Eyebrow>{T.areas.overline}</Eyebrow>
              <h2 className="section-headline">{T.areas.h2} <em>{T.areas.h2em}</em></h2>
              <p className="about-text">{T.areas.p}</p>
              <ul className="town-grid">
                {TOWNS.map((town) => (
                  <li key={town}>
                    <MapPin size={16} />
                    <span>{town}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="areas-photo">
              <img
                src={PHOTOS.areas.src}
                alt={T.areas.imgAlt}
                width={PHOTOS.areas.width}
                height={PHOTOS.areas.height}
              />
            </div>
          </div>
        </section>

        <section id={ids.process} className="process-section" data-nav="process" data-testid="process-section">
          <p className="section-watermark" aria-hidden="true">{T.process.watermark}</p>
          <div className="section-container process-grid">
            <div className="process-photo">
              <img
                src={PHOTOS.process.src}
                alt={T.process.imgAlt}
                width={PHOTOS.process.width}
                height={PHOTOS.process.height}
              />
            </div>
            <div className="process-line" aria-hidden="true" />
            <ol className="process-steps">
              {T.process.steps.map((step, i) => {
                const Icon = [Phone, DollarSign, Shield][i];
                return (
                  <li key={step.num}>
                    <Icon size={22} />
                    <span className="process-num">{step.num}</span>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id={ids.work} className="work-section" data-testid="work-section">
          <div className="section-container work-grid">
            <div className="work-filters">
              <Eyebrow>{T.work.overline}</Eyebrow>
              <h2 className="section-headline">{T.work.h2}</h2>
              <div className="filter-list" role="group" aria-label={T.work.overline}>
                {T.work.filters.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={workFilter === filter.id ? 'is-active' : ''}
                    aria-pressed={workFilter === filter.id}
                    onClick={() => setWorkFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="work-photos">
              {visibleWork.map((item) => (
                <figure key={item.label}>
                  <img
                    src={item.photo.src}
                    alt={item.alt}
                    width={item.photo.width}
                    height={item.photo.height}
                  />
                  <figcaption>{item.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id={ids.faq} className="faq-section" data-nav="faq" data-testid="faq-section">
          <p className="section-watermark" aria-hidden="true">{T.faq.watermark}</p>
          <div className="section-container faq-grid">
            <div className="faq-left">
              <img
                src={PHOTOS.faq.src}
                alt={T.faq.imgAlt}
                width={PHOTOS.faq.width}
                height={PHOTOS.faq.height}
              />
              <div className="standards-card">
                <h3>{T.faq.standardsTitle}</h3>
                <ul>
                  {T.faq.standards.map((item) => (
                    <li key={item}><Check size={16} /> {item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="faq-right">
              <Eyebrow light>{T.faq.overline}</Eyebrow>
              <h2 className="section-headline is-light">{T.faq.h2}</h2>
              <Accordion type="single" collapsible className="faq-accordion">
                {T.faq.items.map((item, i) => (
                  <AccordionItem value={`faq-${i}`} key={item.q} className="faq-item">
                    <AccordionTrigger className="faq-trigger">{item.q}</AccordionTrigger>
                    <AccordionContent className="faq-content">{item.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        <section className="towns-band" data-testid="towns-band">
          <p className="towns-label">{T.townsBand}</p>
          <Marquee items={TOWNS.map((town) => town.toUpperCase())} />
        </section>

        <section className="how-section" data-testid="how-section">
          <div className="section-container">
            <Eyebrow>{T.how.overline}</Eyebrow>
            <h2 className="section-headline">{T.how.h2}</h2>
            <div className="how-grid">
              {T.how.cards.map((card) => (
                <article className="how-card" key={card.title}>
                  <h3>{card.title}</h3>
                  <ul>
                    {card.items.map((item) => (
                      <li key={item}><Check size={16} /> {item}</li>
                    ))}
                  </ul>
                  {card.cta === 'call' ? (
                    <a href={PHONE_LINK} className="btn-storm">{T.nav.callNow} <Arrow /></a>
                  ) : (
                    <a href={WHATSAPP_LINK} className="btn-border">{T.whatsapp} <Arrow /></a>
                  )}
                </article>
              ))}
              <div className="how-photo">
                <img
                  src={PHOTOS.how.src}
                  alt={T.how.imgAlt}
                  width={PHOTOS.how.width}
                  height={PHOTOS.how.height}
                />
                <div className="how-callbar">
                  <a href={PHONE_LINK}>{PHONE}</a>
                  <a href={PHONE_LINK} className="btn-storm">{T.nav.callNow} <Arrow /></a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id={ids.contact} className="contact-section" data-nav="contact" data-testid="contact-section">
          <div className="contact-top">
            <div className="contact-flame">
              <h2>{T.contact.h2}</h2>
              <p>{T.contact.sub}</p>
            </div>
            <div className="contact-storm">
              <a href={`mailto:${CONTACT_EMAIL}`}>{T.contact.emailLabel}: {CONTACT_EMAIL}</a>
              <a href={PHONE_LINK}>{T.contact.phoneLabel}: {PHONE}</a>
            </div>
          </div>
          <div className="contact-bottom">
            <div className="contact-actions">
              <h3>{T.contact.actionTitle}</h3>
              <p>{T.contact.actionBody}</p>
              <a href={PHONE_LINK} className="btn-flame">{T.contact.call} — {PHONE} <Arrow /></a>
              <a href={WHATSAPP_LINK} className="btn-storm">{T.whatsapp} <Arrow /></a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn-border">{T.contact.mail} <Arrow /></a>
              <p className="contact-address">
                <span>{T.contact.mailLabel}</span>
                {MAILING_ADDRESS}
              </p>
            </div>
            <div className="contact-map">
              <PuertoRicoMap title={T.contact.mapTitle} />
              <ul className="town-grid is-compact">
                {TOWNS.map((town) => (
                  <li key={town}><MapPin size={16} /><span>{town}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      ) : (
        <LegalPage kind={page} lang={lang} homeHref={hrefFor('/')} />
      )}

      <footer className="rf-footer" data-testid="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="rf-logo footer-logo">
              <span className="logo-rapid">RAPID</span>
              <span className="logo-fix">FIX</span>
            </div>
            <p className="footer-tagline">{T.footer.tagline}</p>
          </div>

          <div className="footer-contact" data-testid="footer-contact">
            <h4>{T.footer.contact}</h4>
            <a href={PHONE_LINK}><Phone size={14} /> {PHONE}</a>
            <a href={WHATSAPP_LINK}><MessageCircle size={14} /> WhatsApp</a>
            <a href={`mailto:${CONTACT_EMAIL}`}><Mail size={14} /> {CONTACT_EMAIL}</a>
            <p className="footer-address">
              <span>{T.footer.mailLabel}</span>
              {MAILING_ADDRESS}
            </p>
          </div>

          <div className="footer-areas" data-testid="footer-areas">
            <h4>{T.footer.areas}</h4>
            <ul>
              {TOWNS.map((town) => <li key={town}>{town}</li>)}
            </ul>
          </div>

          <div className="footer-links">
            <h4>{T.footer.links}</h4>
            <nav aria-label={T.footer.legalNav}>
              <a href={page === 'home' ? `#${ids.services}` : hrefFor(`/#${ids.services}`)}>{T.nav.services}</a>
              <a href={page === 'home' ? `#${ids.process}` : hrefFor(`/#${ids.process}`)}>{T.nav.process}</a>
              <a href={page === 'home' ? `#${ids.faq}` : hrefFor(`/#${ids.faq}`)}>{T.nav.faq}</a>
              <a href={hrefFor('/privacidad')} data-testid="footer-privacy">{T.footer.privacy}</a>
              <a href={hrefFor('/terminos')} data-testid="footer-terms">{T.footer.terms}</a>
              <a href={WHATSAPP_LINK} data-testid="social-whatsapp">WhatsApp</a>
            </nav>
          </div>
        </div>

        <div className="footer-legal">
          <p>{T.footer.legal}</p>
        </div>
      </footer>
      </WaterRipple>

      <div className={`mobile-sticky-cta ${showMobileCta ? 'show' : ''}`} data-testid="mobile-sticky-cta">
        <a href={PHONE_LINK} className="sticky-call" data-testid="sticky-cta-call">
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
