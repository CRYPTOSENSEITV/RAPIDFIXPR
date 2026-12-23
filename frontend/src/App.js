import React, { useState, useEffect, useLayoutEffect } from 'react';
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
  AlertTriangle, MapPin, Mail, Menu, X, Thermometer, Globe,
  Check, FileText, Award, Sparkles,
} from 'lucide-react';

const PHONE = '939-268-8367';
const PHONE_LINK = 'tel:9392688367';
const WHATSAPP_LINK = 'https://wa.me/19392688367';
const HOME_TITLE = 'RapidFix PR';
const HOME_DESCRIPTION = 'RapidFix PR — 24/7 emergency plumbing in Puerto Rico. Fast. Reliable. From here.';
const TOWNS = ['San Juan', 'Bayamón', 'Carolina', 'Caguas', 'Ponce', 'Guaynabo', 'Trujillo Alto', 'Toa Baja'];

const IMG = {
  heroBg: { file: 'rox-hero-bg.webp', w: 1920, h: 1000 },
  heroPlumber: { file: 'rox-hero-plumber-cutout.webp', w: 800, h: 880 },
  aboutTeam: { file: 'rox-about-team.webp', w: 760, h: 900 },
  aboutConsult: { file: 'rox-about-consult.webp', w: 700, h: 760 },
  emergency: { file: 'rox-service-emergency.webp', w: 640, h: 520 },
  leaks: { file: 'rox-service-leaks.webp', w: 640, h: 520 },
  pipes: { file: 'rox-service-pipes.webp', w: 640, h: 520 },
  heaters: { file: 'rox-service-heaters.webp', w: 640, h: 520 },
  drains: { file: 'rox-service-drains.webp', w: 640, h: 520 },
  cisterns: { file: 'rox-service-cisterns.webp', w: 640, h: 520 },
  whyBg: { file: 'rox-why-bg.webp', w: 1600, h: 640 },
  scheduleBg: { file: 'rox-schedule-bg.webp', w: 1920, h: 760 },
  faq: { file: 'rox-faq.webp', w: 800, h: 620 },
  ctaCutout: { file: 'rox-cta-cutout.webp', w: 600, h: 1040 },
  whyCutout: { file: 'rox-why-cutout.webp', w: 700, h: 900 },
  contactCutout: { file: 'rox-contact-cutout.webp', w: 660, h: 1040 },
};

const SERVICE_IMGS = [IMG.emergency, IMG.leaks, IMG.pipes, IMG.heaters, IMG.drains, IMG.cisterns];
const serviceIcons = [
  <AlertTriangle key="e" />, <Droplets key="l" />, <Wrench key="p" />,
  <Thermometer key="h" />, <ArrowDownCircle key="d" />, <Database key="c" />,
];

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

function RoxImg({ img, alt, eager, priority, className, style, decorative }) {
  return (
    <img
      src={`/images/rox/${img.file}`}
      width={img.w}
      height={img.h}
      alt={decorative ? '' : alt}
      className={className}
      style={style}
      loading={eager || priority ? 'eager' : 'lazy'}
      decoding={eager || priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
    />
  );
}

function Pill({ href, children, variant = 'yellow', className = '', onClick, ...rest }) {
  const cls = `rx-pill rx-pill-${variant} ${className}`.trim();
  const inner = (
    <>
      <span>{children}</span>
      <span className="rx-pill-arrow" aria-hidden="true">↗</span>
    </>
  );
  if (href) {
    return <a href={href} className={cls} onClick={onClick} {...rest}>{inner}</a>;
  }
  return <button type="button" className={cls} onClick={onClick} {...rest}>{inner}</button>;
}

function Eyebrow({ children }) {
  return (
    <p className="rx-eyebrow">
      <Sparkles size={14} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

const txt = {
  es: {
    skip: 'Saltar al contenido',
    nav: {
      home: 'Inicio', about: 'Nosotros', services: 'Servicios', work: 'Trabajos',
      faq: 'Preguntas', contact: 'Contacto', callNow: 'Llama Ahora',
    },
    hero: {
      overline: 'Bienvenido a RapidFix',
      h1a: 'Cuando el agua sube,',
      h1b: 'llegamos.',
      sub: 'La respuesta de plomería más rápida de Puerto Rico. 45 minutos o menos, 24/7, porque tu hogar no puede esperar hasta mañana.',
      cta: `Llama Ahora — ${PHONE}`,
      badge: 'Disponible',
      chips: ['24/7 Servicio', 'Licencia #6921 & Seguro', '45 Min Respuesta', 'Precios Transparentes'],
      bgAlt: 'Interior oscuro con tuberías de cobre y herramientas de plomería',
      plumberAlt: 'Plomero maestro de RapidFix con caja de herramientas',
      thumb1Alt: 'Plomero de emergencia cerrando la llave de paso bajo un lavamanos con linterna',
      thumb2Alt: 'Equipo de plomeros de RapidFix en una casa en Puerto Rico',
    },
    about: {
      overline: 'Sobre Nosotros',
      h2a: 'DE AQUÍ.',
      h2b: 'Para aquí.',
      p1: 'No somos una franquicia del mainland. Somos boricuas que entendemos el salitre, las tuberías viejas, y el vecino que necesita ayuda al lado. Nacimos en Puerto Rico, nos formamos aquí, y trabajamos para nuestra comunidad.',
      areasTitle: 'Áreas de servicio en Puerto Rico',
      contact: 'Contáctanos',
      stat: '24/7',
      statSub: 'Emergencias',
      license: 'Licencia #6921',
      licensed: 'Licenciado y Asegurado',
      response: '45 MIN',
      responseSub: 'Respuesta meta',
      drillAlt: 'Plomero detectando fugas con detector acústico y medidor de humedad en una pared de azulejos',
      teamAlt: 'Equipo de plomeros de RapidFix en una casa en Puerto Rico',
      consultAlt: 'Plomero mostrando un estimado en una tableta a una clienta en su cocina',
    },
    trust: {
      title: 'Por qué RapidFix',
      sub: 'Licencia & Seguro · Precios transparentes',
      items: ['24/7 Servicio', 'Licencia #6921 & Seguro', '45 Min Respuesta', 'Precios Transparentes'],
    },
    services: {
      overline: 'Servicios',
      h2: 'Servicios de Plomería en Puerto Rico',
      p: 'Emergencias, fugas, tuberías, calentadores, drenajes y cisternas. El trabajo concreto queda descrito en el estimado.',
      cta: 'Llama Ahora',
      items: [
        { name: 'Emergencias 24/7', desc: 'Servicio de emergencia las 24 horas. Llegamos en 45 minutos o menos, cualquier día del año.', alt: 'Plomero de emergencia cerrando la llave de paso bajo un lavamanos con linterna' },
        { name: 'Detección de Fugas', desc: 'Tecnología avanzada para encontrar fugas ocultas sin romper paredes ni pisos.', alt: 'Plomero detectando fugas con detector acústico y medidor de humedad en una pared de azulejos' },
        { name: 'Reparación de Tuberías', desc: 'Reparamos y reemplazamos tuberías dañadas por corrosión, edad o impacto de huracanes.', alt: 'Manos de plomero ajustando tuberías nuevas de cobre con llave' },
        { name: 'Calentadores de Agua', desc: 'Instalación y reparación de calentadores. Agua caliente cuando la necesitas.', alt: 'Plomero revisando un calentador de agua sin tanque con tuberías de cobre' },
        { name: 'Destape de Drenajes', desc: 'Desobstrucción profesional de drenajes y líneas de desagüe con equipo especializado.', alt: 'Plomero destapando el drenaje del fregadero con una máquina de serpiente' },
        { name: 'Sistemas de Cisterna', desc: 'Mantenimiento, reparación e instalación de cisternas y bombas de agua.', alt: 'Cisterna de agua en el techo con bomba de presión en una casa en Puerto Rico' },
      ],
    },
    touch: {
      h2: 'Hablemos',
      p: 'Este sitio no tiene formularios. Llámanos, escríbenos por WhatsApp o envía un correo.',
      call: `Llamar ${PHONE}`,
      cutoutAlt: 'Plomero con casco amarillo sonriendo y señalando',
      photoAlt: 'Equipo de plomeros de RapidFix en una casa en Puerto Rico',
    },
    why: {
      overline: 'La Diferencia RapidFix',
      h2: 'Rápido. Confiable. De aquí.',
      left: ['Emergencias 24/7', 'Precios transparentes', 'Siempre disponibles'],
      right: ['Licencia #6921 & Seguro', 'Estimado antes de empezar', 'Garantía según el estimado escrito'],
      card: '45 MIN',
      cardSub: 'O menos — respuesta meta',
      badge: 'SERVICIO 24/7 EN PUERTO RICO ✳ SERVICIO 24/7 EN PUERTO RICO ✳ ',
      cutoutAlt: 'Plomero sonriente con los brazos cruzados',
      bgAlt: 'Mesa de trabajo con piezas de bronce, tubería de cobre, herramientas y planos',
    },
    work: {
      overline: 'Lo que resolvemos',
      h2: 'Trabajo de plomería en Puerto Rico',
      p: 'Así trabajamos en cada servicio.',
      cta: 'Llama Ahora',
    },
    how: {
      overline: 'Cómo trabajamos',
      h2: 'Así trabaja RapidFix',
      p: 'Estándares reales, sin nombres inventados. Si quieres ver al equipo, llámanos.',
      cta: 'Contáctanos',
      cards: [
        { plate: 'Licencia #6921', alt: 'Plomero maestro de RapidFix con caja de herramientas' },
        { plate: 'Asegurado', alt: 'Plomero hablando por teléfono con la mano en la cintura' },
        { plate: 'Estimado antes de empezar', alt: 'Plomero sonriente con los brazos cruzados' },
        { plate: '24/7', alt: 'Plomero con casco amarillo sonriendo y señalando' },
      ],
    },
    schedule: {
      h2: '¿Emergencia de plomería? Estamos a 45 minutos.',
      p: 'Llámanos o escríbenos por WhatsApp.',
      cta: `Llama Ahora — ${PHONE}`,
      bgAlt: 'Manos de plomero apretando una conexión de bronce con una llave',
    },
    plans: {
      overline: 'Cómo trabajamos',
      h2: 'Claridad desde el primer minuto',
      cards: [
        {
          kicker: 'Paso 1',
          title: 'Estimado claro',
          items: ['Estimado antes de iniciar', 'Ves alcance y precio primero', 'Sin cargos ocultos'],
          cta: 'Llama Ahora',
          href: 'tel',
        },
        {
          kicker: 'Paso 2',
          title: 'Sin sorpresas',
          items: ['Cancelación gratis antes de despacho', 'El trabajo realizado se factura', 'Garantía de mano de obra según estimado escrito'],
          cta: 'Llama Ahora',
          href: 'tel',
        },
        {
          kicker: 'Paso 3',
          title: 'Contacto directo',
          items: ['Llamada, WhatsApp o email', 'Sin formularios en la web', 'Licencia #6921 y seguro'],
          cta: 'WhatsApp',
          href: 'wa',
        },
      ],
    },
    faq: {
      overline: 'Preguntas',
      h2: 'Preguntas frecuentes y respuestas',
      photoAlt: 'Plomero revisando una llave de cocina mientras conversa con una clienta',
      items: [
        { q: '¿Dan estimado antes de empezar?', a: 'Sí. Te damos un estimado antes de hacer el trabajo. Ves el alcance y el precio antes de empezar.' },
        { q: '¿Puedo cancelar si cambio de opinión?', a: 'Si cancelas antes de que un técnico salga para tu casa, no hay cargo. El trabajo ya hecho se cobra.' },
        { q: '¿Tienen licencia y seguro?', a: `${LEGAL_NAME} opera con Licencia #6921. Estamos licenciados y asegurados.` },
        { q: '¿Cómo funciona la llegada en 45 minutos?', a: `La hora de llegada es una meta. No es una garantía, salvo que ${LEGAL_NAME} la confirme por escrito.` },
        { q: '¿Cómo los contacto y recogen datos en la web?', a: 'Este sitio no recoge datos personales a través de formularios. No hay formularios que llenar. El contacto es por teléfono, por WhatsApp o por correo.' },
      ],
    },
    standards: {
      overline: 'Estándares',
      h2: 'Cómo trabajamos en tu hogar',
      cards: [
        { title: 'Licencia #6921 y seguro', label: 'Licenciado y Asegurado', text: `${LEGAL_NAME} trabaja con Licencia #6921. Estamos licenciados y asegurados.`, alt: 'Plomero revisando una llave de cocina mientras conversa con una clienta', icon: 'shield' },
        { title: 'Estimado antes de empezar', label: 'Ves alcance y precio', text: 'Te damos un estimado antes de hacer el trabajo. Ves el alcance y el precio antes de empezar.', alt: 'Manos de plomero ajustando tuberías nuevas de cobre con llave', icon: 'file' },
        { title: 'Garantía según el estimado escrito', label: 'Mano de obra', text: 'La garantía de mano de obra es la que indique el estimado por escrito.', alt: 'Plomero revisando un calentador de agua sin tanque con tuberías de cobre', icon: 'clock' },
      ],
    },
    contact: {
      h2: 'Contáctanos hoy para asistencia rápida',
      p: 'Este sitio no tiene formularios. Llámanos, escríbenos por WhatsApp o envía un correo.',
      mailLabel: 'Dirección postal',
      cta: `Llamar ${PHONE}`,
      bgAlt: 'Interior oscuro con tuberías de cobre y herramientas de plomería',
      cutoutAlt: 'Plomero hablando por teléfono con la mano en la cintura',
    },
    tips: {
      overline: 'Servicios',
      h2: 'Lo que más nos piden',
      p: 'Tres servicios frecuentes en hogares de Puerto Rico.',
      cta: 'Llama Ahora',
      cards: [
        { title: 'Detección de Fugas', text: 'Tecnología avanzada para encontrar fugas ocultas sin romper paredes ni pisos.', alt: 'Plomero detectando fugas con detector acústico y medidor de humedad en una pared de azulejos' },
        { title: 'Calentadores de Agua', text: 'Instalación y reparación de calentadores. Agua caliente cuando la necesitas.', alt: 'Plomero revisando un calentador de agua sin tanque con tuberías de cobre' },
        { title: 'Sistemas de Cisterna', text: 'Mantenimiento, reparación e instalación de cisternas y bombas de agua.', alt: 'Cisterna de agua en el techo con bomba de presión en una casa en Puerto Rico' },
      ],
    },
    footerCta: {
      h2a: '¿Listo para resolver tu reparación?',
      h2b: 'Pide tu estimado hoy.',
    },
    footer: {
      tagline: "Pa' eso estamos.",
      links: 'Enlaces',
      services: 'Servicios',
      contact: 'Contacto',
      mailLabel: 'Dirección postal',
      legal: `© 2026 ${LEGAL_NAME} · Plomería Profesional · Licencia #6921`,
      privacy: 'Privacidad',
      terms: 'Términos',
      legalNav: 'Información legal',
    },
    menuOpen: 'Cerrar menú',
    menuClosed: 'Abrir menú',
    langLabel: 'Cambiar idioma a inglés',
    mobileCta: 'Llama Ahora',
  },
  en: {
    skip: 'Skip to content',
    nav: {
      home: 'Home', about: 'About', services: 'Services', work: 'Work',
      faq: 'FAQ', contact: 'Contact', callNow: 'Call Now',
    },
    hero: {
      overline: 'Welcome to RapidFix',
      h1a: 'When the water rises,',
      h1b: 'we show up.',
      sub: "Puerto Rico's fastest plumbing response. 45 minutes or less, 24/7, because your home can't wait until mañana.",
      cta: `Call Now — ${PHONE}`,
      badge: 'Available',
      chips: ['24/7 Service', 'License #6921 & Insured', '45 Min Response', 'Transparent Pricing'],
      bgAlt: 'Dark interior with copper pipes and plumbing tools',
      plumberAlt: 'RapidFix master plumber with a tool caddy',
      thumb1Alt: 'Emergency plumber shutting the water valve under a sink with a flashlight',
      thumb2Alt: 'RapidFix plumbing team in a Puerto Rico home',
    },
    about: {
      overline: 'About Us',
      h2a: 'FROM HERE.',
      h2b: 'For here.',
      p1: "We're not a mainland franchise. We're boricuas who understand the salt air, the aging pipes, and the neighbor who needs help next door. Born in Puerto Rico, trained here, working for our community.",
      areasTitle: 'Service areas in Puerto Rico',
      contact: 'Contact us',
      stat: '24/7',
      statSub: 'Emergencies',
      license: 'License #6921',
      licensed: 'Licensed & Insured',
      response: '45 MIN',
      responseSub: 'Response goal',
      drillAlt: 'Plumber detecting leaks with an acoustic detector and moisture meter on a tiled wall',
      teamAlt: 'RapidFix plumbing team in a Puerto Rico home',
      consultAlt: 'Plumber showing an estimate on a tablet to a homeowner in her kitchen',
    },
    trust: {
      title: 'Why RapidFix',
      sub: 'Licensed & Insured · Transparent pricing',
      items: ['24/7 Service', 'License #6921 & Insured', '45 Min Response', 'Transparent Pricing'],
    },
    services: {
      overline: 'Services',
      h2: 'Plumbing Services in Puerto Rico',
      p: 'Emergencies, leaks, pipes, water heaters, drains, and cisterns. The specific job is described in the estimate.',
      cta: 'Call Now',
      items: [
        { name: '24/7 Emergencies', desc: 'Round-the-clock emergency service. We arrive in 45 minutes or less, any day of the year.', alt: 'Emergency plumber shutting the water valve under a sink with a flashlight' },
        { name: 'Leak Detection', desc: 'Advanced technology to find hidden leaks without breaking walls or floors.', alt: 'Plumber detecting leaks with an acoustic detector and moisture meter on a tiled wall' },
        { name: 'Pipe Repair', desc: 'We repair and replace pipes damaged by corrosion, age, or hurricane impact.', alt: "Plumber's hands fitting new copper pipes with a wrench" },
        { name: 'Water Heaters', desc: 'Installation and repair of water heaters. Hot water when you need it.', alt: 'Plumber checking a tankless water heater with copper piping' },
        { name: 'Drain Clearing', desc: 'Professional drain and sewer line clearing with specialized equipment.', alt: 'Plumber clearing a kitchen sink drain with a drain snake machine' },
        { name: 'Cistern Systems', desc: 'Maintenance, repair, and installation of cisterns and water pumps.', alt: 'Rooftop water cistern with pressure pump on a Puerto Rico house' },
      ],
    },
    touch: {
      h2: 'Get in touch',
      p: 'This site has no forms. Call, WhatsApp or email us.',
      call: `Call ${PHONE}`,
      cutoutAlt: 'Plumber in a yellow hard hat smiling and pointing',
      photoAlt: 'RapidFix plumbing team in a Puerto Rico home',
    },
    why: {
      overline: 'The RapidFix Difference',
      h2: 'Fast. Reliable. From here.',
      left: ['24/7 emergencies', 'Transparent pricing', 'Always available'],
      right: ['License #6921 & Insured', 'Estimate before work', 'Guarantee per written estimate'],
      card: '45 MIN',
      cardSub: 'Or less — response goal',
      badge: '24/7 SERVICE IN PUERTO RICO ✳ 24/7 SERVICE IN PUERTO RICO ✳ ',
      cutoutAlt: 'Smiling plumber with arms crossed',
      bgAlt: 'Workbench with brass fittings, copper tubing, tools and plans',
    },
    work: {
      overline: 'What we fix',
      h2: 'Plumbing work in Puerto Rico',
      p: 'This is how we work on every job.',
      cta: 'Call Now',
    },
    how: {
      overline: 'How we work',
      h2: 'How RapidFix works',
      p: 'Real standards, with no invented staff names. Call us if you want to reach the team.',
      cta: 'Contact us',
      cards: [
        { plate: 'License #6921', alt: 'RapidFix master plumber with a tool caddy' },
        { plate: 'Insured', alt: 'Plumber talking on the phone with hand on hip' },
        { plate: 'Estimate before work', alt: 'Smiling plumber with arms crossed' },
        { plate: '24/7', alt: 'Plumber in a yellow hard hat smiling and pointing' },
      ],
    },
    schedule: {
      h2: "Plumbing emergency? We're 45 minutes away.",
      p: 'Call us or message us on WhatsApp.',
      cta: `Call Now — ${PHONE}`,
      bgAlt: "Plumber's hands tightening a brass fitting with a wrench",
    },
    plans: {
      overline: 'How we work',
      h2: 'Clarity from the first minute',
      cards: [
        {
          kicker: 'Step 1',
          title: 'Clear estimate',
          items: ['Estimate before work starts', 'You see scope and price first', 'No hidden charges'],
          cta: 'Call Now',
          href: 'tel',
        },
        {
          kicker: 'Step 2',
          title: 'No surprises',
          items: ['Free cancellation before dispatch', 'Completed work is billed', 'Workmanship guarantee per written estimate'],
          cta: 'Call Now',
          href: 'tel',
        },
        {
          kicker: 'Step 3',
          title: 'Direct contact',
          items: ['Call, WhatsApp, or email', 'No forms on the website', 'License #6921 and insurance'],
          cta: 'WhatsApp',
          href: 'wa',
        },
      ],
    },
    faq: {
      overline: 'FAQs',
      h2: 'Frequently asked questions and answers',
      photoAlt: 'Plumber checking a kitchen faucet while talking with a homeowner',
      items: [
        { q: 'Do you give an estimate before starting?', a: 'Yes. We give you an estimate before the work starts. You see the scope and the price before we begin.' },
        { q: 'Can I cancel if I change my mind?', a: 'If you cancel before a technician is dispatched, there is no charge. Work already done is billed.' },
        { q: 'Are you licensed and insured?', a: `${LEGAL_NAME} operates under License #6921. We are licensed and insured.` },
        { q: 'How does the 45-minute arrival work?', a: `Arrival time is a goal. It is not a guarantee unless ${LEGAL_NAME} confirms it in writing.` },
        { q: 'How do I contact you, and do you collect data on the website?', a: 'This site does not collect personal data through forms. There are no forms to fill out. Contact is by phone, WhatsApp, or email.' },
      ],
    },
    standards: {
      overline: 'Standards',
      h2: 'How we work in your home',
      cards: [
        { title: 'License #6921 and insurance', label: 'Licensed & Insured', text: `${LEGAL_NAME} works under License #6921. We are licensed and insured.`, alt: 'Plumber checking a kitchen faucet while talking with a homeowner', icon: 'shield' },
        { title: 'Estimate before work, you see scope and price', label: 'Scope and price first', text: 'We give you an estimate before the work starts. You see the scope and the price before we begin.', alt: "Plumber's hands fitting new copper pipes with a wrench", icon: 'file' },
        { title: 'Workmanship guarantee per written estimate', label: 'Written estimate', text: 'The workmanship guarantee is the one stated in the written estimate.', alt: 'Plumber checking a tankless water heater with copper piping', icon: 'clock' },
      ],
    },
    contact: {
      h2: 'Contact us today for fast assistance',
      p: 'This site has no forms. Call, WhatsApp or email us.',
      mailLabel: 'Mailing address',
      cta: `Call ${PHONE}`,
      bgAlt: 'Dark interior with copper pipes and plumbing tools',
      cutoutAlt: 'Plumber talking on the phone with hand on hip',
    },
    tips: {
      overline: 'Services',
      h2: 'Jobs we handle most',
      p: 'Three frequent services in Puerto Rico homes.',
      cta: 'Call Now',
      cards: [
        { title: 'Leak Detection', text: 'Advanced technology to find hidden leaks without breaking walls or floors.', alt: 'Plumber detecting leaks with an acoustic detector and moisture meter on a tiled wall' },
        { title: 'Water Heaters', text: 'Installation and repair of water heaters. Hot water when you need it.', alt: 'Plumber checking a tankless water heater with copper piping' },
        { title: 'Cistern Systems', text: 'Maintenance, repair, and installation of cisterns and water pumps.', alt: 'Rooftop water cistern with pressure pump on a Puerto Rico house' },
      ],
    },
    footerCta: {
      h2a: 'Ready to fix your repair?',
      h2b: 'Ask for your estimate today.',
    },
    footer: {
      tagline: "That's what we're here for.",
      links: 'Links',
      services: 'Services',
      contact: 'Contact',
      mailLabel: 'Mailing address',
      legal: `© 2026 ${LEGAL_NAME} · Professional Plumbing · License #6921`,
      privacy: 'Privacy',
      terms: 'Terms',
      legalNav: 'Legal',
    },
    menuOpen: 'Close menu',
    menuClosed: 'Open menu',
    langLabel: 'Switch language to Spanish',
    mobileCta: 'Call Now',
  },
};

const HOW_IMGS = [
  { img: IMG.heroPlumber, fit: 'contain' },
  { img: IMG.contactCutout, fit: 'contain' },
  { img: IMG.whyCutout, fit: 'contain' },
  { img: IMG.ctaCutout, fit: 'contain' },
];
const STANDARD_IMGS = [
  { img: IMG.faq, pos: '40% center' },
  { img: IMG.pipes, pos: '65% center' },
  { img: IMG.heaters, pos: '35% center' },
];
const TIP_IMGS = [
  { img: IMG.leaks, pos: '60% center' },
  { img: IMG.heaters, pos: '35% center' },
  { img: IMG.cisterns, pos: 'center' },
];
const WORK_POS = ['55% center', '60% center', '40% center', '50% 30%', '45% center', 'center'];
const TRUST_ICONS = [<Clock key="c" />, <Shield key="s" />, <Zap key="z" />, <DollarSign key="d" />];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showMobileCta, setShowMobileCta] = useState(false);
  const [lang, setLang] = useState(() => {
    const value = new URLSearchParams(window.location.search).get('lang');
    if (value === 'en' || value === 'es') return value;
    return defaultLangForPath(window.location.pathname);
  });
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
    setMenuOpen(false);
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
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      setShowMobileCta(window.scrollY > window.innerHeight * 0.5);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const goHome = () => {
    setMenuOpen(false);
    if (page !== 'home') {
      window.location.assign(hrefFor('/'));
      return;
    }
    document.getElementById('inicio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const navItems = [
    { id: 'inicio', label: T.nav.home },
    { id: 'nosotros', label: T.nav.about },
    { id: 'servicios', label: T.nav.services },
    { id: 'trabajos', label: T.nav.work },
    { id: 'preguntas', label: T.nav.faq },
    { id: 'contacto', label: T.nav.contact },
  ];

  const hashHref = (id) => (page === 'home' ? `#${id}` : hrefFor(`/#${id}`));

  return (
    <div className="rf-app rx-app">
      <a className="rx-skip" href={page === 'home' ? '#main' : '#legal'}>{T.skip}</a>

      <header className={`rf-nav rx-nav ${scrolled || page !== 'home' ? 'scrolled' : ''}`} data-testid="main-nav">
        <div className="nav-inner rx-nav-inner">
          <button
            className="rf-logo rx-logo"
            onClick={goHome}
            data-testid="logo"
            aria-label="RapidFix Home"
          >
            <span className="logo-rapid">RAPID</span>
            <span className="logo-fix">FIX</span>
          </button>

          <nav className="nav-links rx-nav-links" data-testid="nav-links" aria-label={lang === 'es' ? 'Principal' : 'Primary'}>
            {navItems.map((item) => (
              <a key={item.id} href={hashHref(item.id)}>{item.label}</a>
            ))}
          </nav>

          <button
            className="lang-toggle rx-lang"
            onClick={toggleLang}
            data-testid="lang-toggle"
            aria-label={T.langLabel}
          >
            <Globe size={14} />
            <span>{lang === 'es' ? 'EN' : 'ES'}</span>
          </button>

          <Pill href={PHONE_LINK} className="nav-cta rx-nav-cta" data-testid="nav-cta-call">
            {T.nav.callNow}
          </Pill>

          <button
            className="nav-hamburger rx-hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="hamburger-menu"
            aria-label={menuOpen ? T.menuOpen : T.menuClosed}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu-overlay rx-mobile-menu ${menuOpen ? 'open' : ''}`}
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
        <nav aria-label={lang === 'es' ? 'Móvil' : 'Mobile'}>
          {navItems.map((item) => (
            <a key={item.id} href={hashHref(item.id)} onClick={() => setMenuOpen(false)}>{item.label}</a>
          ))}
        </nav>
        <a href={PHONE_LINK} className="mobile-menu-cta rx-pill rx-pill-yellow" data-testid="mobile-menu-cta" onClick={() => setMenuOpen(false)}>
          <span className="phone-nowrap">{T.nav.callNow} — {PHONE}</span>
          <span className="rx-pill-arrow" aria-hidden="true">↗</span>
        </a>
      </div>

      <WaterRipple>
        {page === 'home' ? (
          <main id="main" tabIndex={-1}>
            {/* 1 Hero */}
            <section id="inicio" className="rx-hero" data-testid="hero-section">
              <div className="rx-hero-bg">
                <RoxImg img={IMG.heroBg} alt={T.hero.bgAlt} priority className="rx-hero-bg-img" />
                <div className="rx-hero-overlay" />
              </div>
              <div className="rx-wrap rx-hero-grid">
                <div className="rx-hero-copy">
                  <Eyebrow>{T.hero.overline}</Eyebrow>
                  <h1 className="rx-hero-title" data-testid="hero-headline">
                    {T.hero.h1a}
                    <span className="rx-hero-line2"><Sparkles size={28} aria-hidden="true" /> {T.hero.h1b}</span>
                  </h1>
                  <p className="rx-hero-sub" data-testid="hero-subcopy">{T.hero.sub}</p>
                  <div className="rx-hero-ctas">
                    <Pill href={PHONE_LINK} data-testid="hero-cta-call">
                      <span className="phone-nowrap">{T.hero.cta}</span>
                    </Pill>
                    <a href={WHATSAPP_LINK} className="rx-wa-circle" data-testid="hero-cta-whatsapp">
                      <span className="rx-wa-icon"><MessageCircle size={22} /></span>
                      WhatsApp
                    </a>
                  </div>
                  <div className="rx-glass-card" data-testid="trust-bar">
                    {T.hero.chips.map((chip, i) => (
                      <span key={chip} className="rx-glass-chip">{TRUST_ICONS[i]} {chip}</span>
                    ))}
                  </div>
                  <div className="rx-hero-thumbs">
                    <RoxImg img={IMG.emergency} alt={T.hero.thumb1Alt} eager className="rx-thumb rx-thumb-1" style={{ objectPosition: '55% center' }} />
                    <RoxImg img={IMG.aboutTeam} alt={T.hero.thumb2Alt} eager className="rx-thumb rx-thumb-2" style={{ objectPosition: 'center 25%' }} />
                  </div>
                </div>
                <div className="rx-hero-visual">
                  <div className="rx-hero-badge">
                    <Clock size={18} aria-hidden="true" />
                    <strong>24/7</strong>
                    <span>{T.hero.badge}</span>
                  </div>
                  <div className="rx-hero-blue">
                    <RoxImg img={IMG.heroPlumber} alt={T.hero.plumberAlt} priority className="rx-hero-cutout" />
                  </div>
                </div>
              </div>
            </section>

            {/* 2 About */}
            <section id="nosotros" className="rx-about" data-testid="about-section">
              <div className="rx-wrap">
                <div className="rx-about-head">
                  <div>
                    <Eyebrow>{T.about.overline}</Eyebrow>
                    <h2 className="rx-h2">{T.about.h2a} <span className="rx-blue">{T.about.h2b}</span></h2>
                  </div>
                  <p className="rx-lead">{T.about.p1}</p>
                </div>
                <div className="rx-about-grid">
                  <div className="rx-about-left">
                    <div className="rx-cream-card rx-brick">
                      <h3>{T.about.areasTitle}</h3>
                      <ul className="rx-towns">
                        {TOWNS.map((town) => <li key={town}>{town}</li>)}
                      </ul>
                    </div>
                    <RoxImg img={IMG.leaks} alt={T.about.drillAlt} className="rx-about-photo" style={{ objectPosition: '60% center' }} />
                  </div>
                  <div className="rx-about-center">
                    <RoxImg img={IMG.aboutTeam} alt={T.about.teamAlt} className="rx-about-team" />
                    <Pill href="#contacto" className="rx-about-pill">{T.about.contact}</Pill>
                  </div>
                  <div className="rx-about-right">
                    <div className="rx-cream-card rx-stat-card">
                      <strong>{T.about.stat}</strong>
                      <span>{T.about.statSub}</span>
                    </div>
                    <div className="rx-white-card rx-license-card">
                      <span className="rx-icon-circle"><Award size={20} /></span>
                      <div>
                        <strong>{T.about.license}</strong>
                        <span>{T.about.licensed}</span>
                      </div>
                    </div>
                    <div className="rx-about-consult-wrap">
                      <RoxImg img={IMG.aboutConsult} alt={T.about.consultAlt} className="rx-about-consult" />
                      <div className="rx-cream-card rx-overlap-stat">
                        <span className="rx-icon-circle"><Clock size={18} /></span>
                        <strong>{T.about.response}</strong>
                        <span>{T.about.responseSub}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Trust strip */}
            <section className="rx-trust-strip" aria-label={T.trust.title}>
              <div className="rx-wrap">
                <div className="rx-trust-card">
                  <div>
                    <h2 className="rx-h3">{T.trust.title}</h2>
                    <p>{T.trust.sub}</p>
                  </div>
                  <ul className="rx-trust-facts">
                    {T.trust.items.map((item, i) => (
                      <li key={item}>
                        <span className="rx-icon-circle">{TRUST_ICONS[i]}</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* 4 Services */}
            <section id="servicios" className="rx-services" data-testid="services-section">
              <div className="rx-wrap">
                <div className="rx-section-head">
                  <div>
                    <Eyebrow>{T.services.overline}</Eyebrow>
                    <h2 className="rx-h2">{T.services.h2}</h2>
                    <p className="rx-lead">{T.services.p}</p>
                  </div>
                  <Pill href={PHONE_LINK}>{T.services.cta}</Pill>
                </div>
                <div className="rx-service-grid">
                  {T.services.items.map((s, i) => (
                    <article className="rx-service-card" key={s.name} data-testid={`service-card-${i}`}>
                      <div className="rx-service-top">
                        <h3>{s.name}</h3>
                        <a href={PHONE_LINK} className="rx-icon-circle rx-arrow-circle" aria-label={`${T.services.cta}: ${s.name}`}>↗</a>
                      </div>
                      <p>{s.desc}</p>
                      <div className="rx-service-photo">
                        <RoxImg img={SERVICE_IMGS[i]} alt={s.alt} />
                        <span className="rx-icon-circle rx-service-icon">{serviceIcons[i]}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* 5 Get in touch */}
            <section className="rx-touch" data-testid="touch-section">
              <div className="rx-touch-left">
                <RoxImg img={IMG.ctaCutout} alt={T.touch.cutoutAlt} className="rx-touch-cutout" />
              </div>
              <div className="rx-touch-card">
                <h2 className="rx-h3">{T.touch.h2}</h2>
                <p>{T.touch.p}</p>
                <a href={PHONE_LINK} className="rx-fake-field"><Phone size={18} /> <span className="phone-nowrap">{T.touch.call}</span></a>
                <a href={WHATSAPP_LINK} className="rx-fake-field"><MessageCircle size={18} /> WhatsApp</a>
                <a href={`mailto:${CONTACT_EMAIL}`} className="rx-fake-field"><Mail size={18} /> {CONTACT_EMAIL}</a>
              </div>
              <div className="rx-touch-right">
                <RoxImg img={IMG.aboutTeam} alt={T.touch.photoAlt} className="rx-touch-photo" style={{ objectPosition: 'center 30%' }} />
              </div>
            </section>

            {/* 6 Why choose us */}
            <section id="diferencia" className="rx-why" data-testid="difference-section">
              <div className="rx-wrap">
                <div className="rx-center-head">
                  <Eyebrow>{T.why.overline}</Eyebrow>
                  <h2 className="rx-h2">{T.why.h2}</h2>
                </div>
                <div className="rx-why-pills">
                  <ul>
                    {T.why.left.map((item) => (
                      <li key={item}><span className="rx-icon-circle"><Check size={16} /></span>{item}</li>
                    ))}
                  </ul>
                  <ul>
                    {T.why.right.map((item) => (
                      <li key={item}><span className="rx-icon-circle"><Check size={16} /></span>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rx-why-stage">
                  <RoxImg img={IMG.whyBg} alt={T.why.bgAlt} className="rx-why-bg" />
                  <div className="rx-why-circle" aria-hidden="true" />
                  <RoxImg img={IMG.whyCutout} alt={T.why.cutoutAlt} className="rx-why-cutout" />
                  <div className="rx-why-float">
                    <span className="rx-icon-circle"><Zap size={18} /></span>
                    <strong>{T.why.card}</strong>
                    <span>{T.why.cardSub}</span>
                  </div>
                  <div className="rx-spin-badge" aria-hidden="true">
                    <svg viewBox="0 0 160 160">
                      <defs>
                        <path id="rxBadgePath" d="M80,80 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" />
                      </defs>
                      <text>
                        <textPath href="#rxBadgePath">{T.why.badge}</textPath>
                      </text>
                    </svg>
                    <span className="rx-icon-circle">↗</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 7 Work / projects geometry */}
            <section id="trabajos" className="rx-work">
              <div className="rx-wrap">
                <div className="rx-section-head">
                  <div>
                    <Eyebrow>{T.work.overline}</Eyebrow>
                    <h2 className="rx-h2">{T.work.h2}</h2>
                    <p className="rx-lead">{T.work.p}</p>
                  </div>
                  <Pill href={PHONE_LINK}>{T.work.cta}</Pill>
                </div>
                <div className="rx-work-grid">
                  {T.services.items.map((s, i) => (
                    <article className="rx-work-card" key={`work-${s.name}`}>
                      <div className="rx-work-photo">
                        <span className="rx-icon-circle rx-work-notch">{serviceIcons[i]}</span>
                        <RoxImg img={SERVICE_IMGS[i]} alt={s.alt} style={{ objectPosition: WORK_POS[i] }} />
                      </div>
                      <div className="rx-work-label">
                        <h3>{s.name}</h3>
                        <p>{s.desc}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* 8 How we work */}
            <section className="rx-how">
              <div className="rx-wrap">
                <div className="rx-section-head">
                  <div>
                    <Eyebrow>{T.how.overline}</Eyebrow>
                    <h2 className="rx-h2">{T.how.h2}</h2>
                    <p className="rx-lead">{T.how.p}</p>
                  </div>
                  <Pill href="#contacto">{T.how.cta}</Pill>
                </div>
                <div className="rx-how-grid">
                  {T.how.cards.map((card, i) => (
                    <article className="rx-how-card rx-brick" key={card.plate}>
                      <a href={WHATSAPP_LINK} className="rx-icon-circle rx-how-wa" aria-label="WhatsApp">↗</a>
                      <RoxImg img={HOW_IMGS[i].img} alt={card.alt} className="rx-how-cutout" />
                      <div className="rx-how-plate">
                        <strong>{card.plate}</strong>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* 9 Schedule CTA */}
            <section className="rx-schedule" data-testid="emergency-cta">
              <div className="rx-schedule-bg">
                <RoxImg img={IMG.scheduleBg} alt={T.schedule.bgAlt} className="rx-schedule-bg-img" />
                <div className="rx-schedule-overlay" />
              </div>
              <span className="rx-spark rx-spark-a" aria-hidden="true" />
              <span className="rx-spark rx-spark-b" aria-hidden="true" />
              <span className="rx-spark rx-spark-c" aria-hidden="true" />
              <div className="rx-oval rx-oval-1">
                <RoxImg img={IMG.heroPlumber} alt="" decorative style={{ objectFit: 'cover', objectPosition: 'center top' }} />
              </div>
              <div className="rx-oval rx-oval-2">
                <RoxImg img={IMG.emergency} alt="" decorative style={{ objectFit: 'cover', objectPosition: '30% 40%' }} />
              </div>
              <div className="rx-oval rx-oval-3">
                <RoxImg img={IMG.whyCutout} alt="" decorative style={{ objectFit: 'cover', objectPosition: 'center top' }} />
              </div>
              <div className="rx-oval rx-oval-4">
                <RoxImg img={IMG.ctaCutout} alt="" decorative style={{ objectFit: 'cover', objectPosition: 'center top' }} />
              </div>
              <div className="rx-schedule-copy">
                <h2 data-testid="emergency-headline">{T.schedule.h2}</h2>
                <p>{T.schedule.p}</p>
                <div className="rx-hero-ctas">
                  <Pill href={PHONE_LINK} data-testid="emergency-cta-call">
                    <span className="phone-nowrap">{T.schedule.cta}</span>
                  </Pill>
                  <a href={WHATSAPP_LINK} className="rx-text-link" data-testid="emergency-cta-whatsapp">WhatsApp</a>
                </div>
              </div>
            </section>

            {/* 10 Plans without prices */}
            <section className="rx-plans">
              <div className="rx-wrap">
                <div className="rx-center-head">
                  <Eyebrow>{T.plans.overline}</Eyebrow>
                  <h2 className="rx-h2">{T.plans.h2}</h2>
                </div>
                <div className="rx-plan-grid">
                  {T.plans.cards.map((card, i) => (
                    <article className={`rx-plan-card ${i === 1 ? 'featured' : ''}`} key={card.title}>
                      <span className="rx-icon-circle rx-plan-icon">{i === 2 ? <MessageCircle size={18} /> : <FileText size={18} />}</span>
                      <p className="rx-plan-kicker">{card.kicker}</p>
                      <h3>{card.title}</h3>
                      <ul>
                        {card.items.map((item) => (
                          <li key={item}><span className="rx-icon-circle"><Check size={14} /></span>{item}</li>
                        ))}
                      </ul>
                      <a
                        href={card.href === 'wa' ? WHATSAPP_LINK : PHONE_LINK}
                        className="rx-plan-btn"
                      >
                        {card.cta}
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* 11 FAQ */}
            <section id="preguntas" className="rx-faq">
              <div className="rx-wrap rx-faq-grid">
                <div>
                  <Eyebrow>{T.faq.overline}</Eyebrow>
                  <h2 className="rx-h2">{T.faq.h2}</h2>
                  <div className="rx-faq-photo-wrap">
                    <RoxImg img={IMG.faq} alt={T.faq.photoAlt} className="rx-faq-photo" />
                    <a href={PHONE_LINK} className="rx-faq-phone">
                      <Phone size={16} /> <span className="phone-nowrap">{PHONE}</span>
                    </a>
                  </div>
                </div>
                <Accordion type="single" collapsible defaultValue="faq-0" className="rx-faq-list">
                  {T.faq.items.map((item, i) => (
                    <AccordionItem value={`faq-${i}`} key={item.q} className="rx-faq-item">
                      <AccordionTrigger className="rx-faq-trigger">{item.q}</AccordionTrigger>
                      <AccordionContent className="rx-faq-answer">{item.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>

            {/* 12 Standards */}
            <section className="rx-standards">
              <div className="rx-wrap">
                <div className="rx-center-head">
                  <Eyebrow>{T.standards.overline}</Eyebrow>
                  <h2 className="rx-h2">{T.standards.h2}</h2>
                </div>
                <div className="rx-standard-grid">
                  {T.standards.cards.map((card, i) => (
                    <article className="rx-standard-card" key={card.title}>
                      <RoxImg
                        img={STANDARD_IMGS[i].img}
                        alt={card.alt}
                        className="rx-standard-photo"
                        style={{ objectPosition: STANDARD_IMGS[i].pos }}
                      />
                      <div className="rx-standard-body">
                        <span className="rx-standard-icon">
                          {card.icon === 'shield' ? <Shield size={18} /> : card.icon === 'file' ? <FileText size={18} /> : <Clock size={18} />}
                        </span>
                        <h3>{card.title}</h3>
                        <p>{card.text}</p>
                        <span className="rx-standard-label">{card.label}</span>
                        <span className="rx-icon-circle rx-standard-check" aria-hidden="true"><Check size={16} /></span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* 13 Contact */}
            <section id="contacto" className="rx-contact">
              <div className="rx-contact-bg">
                <RoxImg img={IMG.heroBg} alt={T.contact.bgAlt} className="rx-contact-bg-img" />
                <div className="rx-contact-overlay" />
              </div>
              <div className="rx-wrap rx-contact-grid">
                <div className="rx-contact-visual">
                  <RoxImg img={IMG.contactCutout} alt={T.contact.cutoutAlt} className="rx-contact-cutout" />
                </div>
                <div className="rx-contact-panel">
                  <h2>{T.contact.h2}</h2>
                  <p>{T.contact.p}</p>
                  <a href={PHONE_LINK} className="rx-dark-field"><Phone size={18} /> <span className="phone-nowrap">{PHONE}</span></a>
                  <a href={WHATSAPP_LINK} className="rx-dark-field"><MessageCircle size={18} /> WhatsApp</a>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="rx-dark-field"><Mail size={18} /> {CONTACT_EMAIL}</a>
                  <p className="rx-mail-address">
                    <MapPin size={16} aria-hidden="true" />
                    <span><strong>{T.contact.mailLabel}:</strong> {MAILING_ADDRESS}</span>
                  </p>
                  <a href={PHONE_LINK} className="rx-blue-pill">
                    <span className="phone-nowrap">{T.contact.cta}</span>
                  </a>
                </div>
              </div>
            </section>

            {/* 14 Service highlights */}
            <section className="rx-tips">
              <div className="rx-wrap">
                <div className="rx-section-head">
                  <div>
                    <Eyebrow>{T.tips.overline}</Eyebrow>
                    <h2 className="rx-h2">{T.tips.h2}</h2>
                    <p className="rx-lead">{T.tips.p}</p>
                  </div>
                  <Pill href={PHONE_LINK}>{T.tips.cta}</Pill>
                </div>
                <div className="rx-tip-grid">
                  {T.tips.cards.map((card, i) => (
                    <article className="rx-tip-card" key={card.title}>
                      <RoxImg
                        img={TIP_IMGS[i].img}
                        alt={card.alt}
                        className="rx-tip-photo"
                        style={{ objectPosition: TIP_IMGS[i].pos }}
                      />
                      <h3>{card.title}</h3>
                      <p>{card.text}</p>
                      <Pill href={PHONE_LINK}>{T.tips.cta}</Pill>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </main>
        ) : (
          <LegalPage kind={page} lang={lang} homeHref={hrefFor('/')} />
        )}

        <footer className="rf-footer rx-footer" data-testid="footer">
          {page === 'home' && (
            <div className="rx-footer-cta">
              <div className="rx-wrap rx-footer-cta-inner">
                <h2>
                  {T.footerCta.h2a}{' '}
                  <span className="rx-blue">{T.footerCta.h2b}</span>
                </h2>
                <div className="rx-footer-cta-action">
                  <a href={PHONE_LINK} className="rx-outline-circle" aria-label={T.nav.callNow}>↗</a>
                  <a href={PHONE_LINK} className="phone-nowrap rx-footer-phone">{PHONE}</a>
                </div>
              </div>
            </div>
          )}

          <div className="rx-footer-navy">
            <div className="rx-wrap footer-inner rx-footer-grid">
              <div className="footer-brand">
                <div className="rf-logo footer-logo rx-logo">
                  <span className="logo-rapid">RAPID</span>
                  <span className="logo-fix">FIX</span>
                </div>
                <p className="footer-tagline">{T.footer.tagline}</p>
                <a href={WHATSAPP_LINK} className="rx-icon-circle rx-footer-wa" aria-label="WhatsApp" data-testid="social-whatsapp">
                  <MessageCircle size={18} />
                </a>
              </div>

              <div>
                <h3>{T.footer.links}</h3>
                <ul className="rx-footer-list">
                  {navItems.filter((item) => item.id !== 'trabajos').map((item) => (
                    <li key={item.id}><a href={hashHref(item.id)}>{item.label}</a></li>
                  ))}
                </ul>
              </div>

              <div>
                <h3>{T.footer.services}</h3>
                <ul className="rx-footer-list">
                  {T.services.items.map((s) => (
                    <li key={s.name}><a href={hashHref('servicios')}>{s.name}</a></li>
                  ))}
                </ul>
              </div>

              <div className="footer-contact" data-testid="footer-contact">
                <h3>{T.footer.contact}</h3>
                <a href={PHONE_LINK}><Phone size={14} /> <span className="phone-nowrap">{PHONE}</span></a>
                <a href={WHATSAPP_LINK}><MessageCircle size={14} /> WhatsApp</a>
                <a href={`mailto:${CONTACT_EMAIL}`}><Mail size={14} /> {CONTACT_EMAIL}</a>
                <p className="footer-address">
                  <span>{T.footer.mailLabel}</span>
                  {MAILING_ADDRESS}
                </p>
              </div>
            </div>

            <div className="footer-legal rx-footer-legal">
              <p>{T.footer.legal}</p>
              <nav className="footer-legal-nav" aria-label={T.footer.legalNav}>
                <a href={hrefFor('/privacidad')} data-testid="footer-privacy">{T.footer.privacy}</a>
                <a href={hrefFor('/terminos')} data-testid="footer-terms">{T.footer.terms}</a>
              </nav>
            </div>
          </div>
        </footer>
      </WaterRipple>

      <div className={`mobile-sticky-cta rx-sticky ${showMobileCta ? 'show' : ''}`} data-testid="mobile-sticky-cta">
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
