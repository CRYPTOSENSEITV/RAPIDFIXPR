export const CONTACT_EMAIL = 'rapidfixpr@icloud.com';
export const LEGAL_NAME = 'Rapidfix PR LLC.';
export const MAILING_ADDRESS = 'PO BOX 366872, San Juan, PR 00936';

const privacyUpdated = '2027-01-01';
const termsUpdated = '2026-12-15';

export const legalCopy = {
  privacy: {
    es: {
      title: 'Política de privacidad',
      metaTitle: 'Política de privacidad | Rapidfix PR LLC.',
      metaDescription: 'Cómo Rapidfix PR LLC. trata la información en este sitio: sin formularios, con Cloudflare Web Analytics y sin cookies.',
      overline: 'Legal',
      back: 'Volver al inicio',
      updated: `Última actualización: ${privacyUpdated}`,
      intro: [
        `${LEGAL_NAME} te explica aquí, en palabras simples, qué pasa con la información cuando visitas este sitio.`,
      ],
      sections: [
        {
          heading: 'Qué recoge este sitio',
          paragraphs: [
            'Este sitio no recoge datos personales a través de formularios. No hay formularios que llenar.',
            'Este sitio usa Cloudflare Web Analytics, un servicio centrado en la privacidad que no usa cookies y no rastrea visitantes entre sitios, para contar visitas agregadas.',
          ],
        },
        {
          heading: 'Cookies',
          paragraphs: [
            'No usamos cookies. Este sitio no guarda cookies de analítica, de publicidad ni de seguimiento.',
          ],
        },
        {
          heading: 'Cómo nos contactas',
          paragraphs: [
            'El contacto es por teléfono, por WhatsApp o por correo. Usamos tu teléfono, tu mensaje o tu correo solo para responder y atender lo que nos pides.',
            `La dirección postal de ${LEGAL_NAME} es ${MAILING_ADDRESS}.`,
          ],
        },
        {
          heading: 'Otros servicios',
          paragraphs: [
            'Estos son los servicios de terceros que pueden recibir datos cuando usas el sitio:',
          ],
          list: [
            `WhatsApp y Meta. Si tocas WhatsApp, sales de este sitio. Meta, la empresa detrás de WhatsApp, recibe esa conversación según sus propias reglas. ${LEGAL_NAME} usa el mensaje solo para responder y hacer el trabajo.`,
            'Cloudflare. Este sitio está alojado en Cloudflare. Cloudflare puede guardar registros técnicos, como la dirección IP, el navegador, la hora y la página pedida, para operar y proteger el sitio.',
            'Amazon CloudFront. Los videos de fondo se sirven desde CloudFront. Tu navegador pide esos videos directamente a esa red.',
          ],
        },
        {
          heading: 'Preguntas de privacidad',
          paragraphs: [
            'Si tienes una pregunta sobre esta política, escríbenos.',
            `Dirección postal: ${MAILING_ADDRESS}.`,
          ],
          email: true,
        },
      ],
    },
    en: {
      title: 'Privacy policy',
      metaTitle: 'Privacy policy | Rapidfix PR LLC.',
      metaDescription: 'How Rapidfix PR LLC. handles information on this site. No forms, Cloudflare Web Analytics, and no cookies.',
      overline: 'Legal',
      back: 'Back to home',
      updated: `Last updated: ${privacyUpdated}`,
      intro: [
        `${LEGAL_NAME} explains here, in plain words, what happens to information when you visit this site.`,
      ],
      sections: [
        {
          heading: 'What this site collects',
          paragraphs: [
            'This site does not collect personal data through forms. There are no forms to fill out.',
            'This site uses Cloudflare Web Analytics, a privacy-first service that does not use cookies and does not track visitors across sites, to count aggregate visits.',
          ],
        },
        {
          heading: 'Cookies',
          paragraphs: [
            "We don't use cookies. This site does not store analytics, advertising, or tracking cookies.",
          ],
        },
        {
          heading: 'How you contact us',
          paragraphs: [
            'Contact is by phone, WhatsApp, or email. We use your phone number, message, or email only to answer you and take care of the request.',
            `The mailing address for ${LEGAL_NAME} is ${MAILING_ADDRESS}.`,
          ],
        },
        {
          heading: 'Other services',
          paragraphs: [
            'These are the third parties that may receive data when you use the site:',
          ],
          list: [
            `WhatsApp and Meta. If you tap WhatsApp, you leave this site. Meta, the company behind WhatsApp, receives that conversation under its own rules. ${LEGAL_NAME} uses the message only to answer you and do the work.`,
            'Cloudflare. This site is hosted on Cloudflare. Cloudflare may keep technical logs, such as IP address, browser, time, and the page requested, to run and protect the site.',
            'Amazon CloudFront. The background videos are served from CloudFront. Your browser requests those videos directly from that network.',
          ],
        },
        {
          heading: 'Privacy questions',
          paragraphs: [
            'If you have a question about this policy, email us.',
            `Mailing address: ${MAILING_ADDRESS}.`,
          ],
          email: true,
        },
      ],
    },
  },
  terms: {
    es: {
      title: 'Términos de servicio',
      metaTitle: 'Términos de servicio | Rapidfix PR LLC.',
      metaDescription: 'Términos de plomería y reparaciones de Rapidfix PR LLC. en Puerto Rico.',
      overline: 'Legal',
      back: 'Volver al inicio',
      updated: `Última actualización: ${termsUpdated}`,
      intro: [
        `Estos términos aplican cuando contratas a ${LEGAL_NAME} para plomería y reparaciones en Puerto Rico.`,
      ],
      sections: [
        {
          heading: 'Servicios',
          paragraphs: [
            `${LEGAL_NAME} ofrece plomería y reparaciones en Puerto Rico. Eso incluye emergencias, fugas, tuberías, calentadores de agua, drenajes y sistemas de cisterna. El trabajo concreto queda descrito en el estimado.`,
          ],
        },
        {
          heading: 'Estimados',
          paragraphs: [
            'Te damos un estimado antes de hacer el trabajo. Ves el alcance y el precio antes de empezar.',
          ],
        },
        {
          heading: 'Hora de llegada',
          paragraphs: [
            `La hora de llegada es una meta. No es una garantía, salvo que ${LEGAL_NAME} la confirme por escrito.`,
          ],
        },
        {
          heading: 'Cancelación y reembolsos',
          list: [
            'Si cancelas antes de que un técnico salga para tu casa, no hay cargo.',
            'El trabajo ya hecho se cobra.',
            'La garantía de mano de obra es la que indique el estimado por escrito.',
          ],
        },
        {
          heading: 'Límite de responsabilidad',
          paragraphs: [
            `${LEGAL_NAME} responde por el trabajo acordado en el estimado. No respondemos por daños indirectos, por problemas que ya existían en la propiedad y que no eran parte del trabajo, ni por retrasos causados por el clima, por no poder entrar a la propiedad o por falta de materiales.`,
            'Nada en estos términos limita una responsabilidad que la ley de Puerto Rico no permita limitar.',
          ],
        },
        {
          heading: 'Ley que aplica',
          paragraphs: [
            'Estos términos se rigen por las leyes de Puerto Rico.',
          ],
        },
        {
          heading: 'Contacto',
          paragraphs: [
            'Preguntas sobre estos términos:',
            `Dirección postal: ${MAILING_ADDRESS}.`,
          ],
          email: true,
        },
      ],
    },
    en: {
      title: 'Terms of service',
      metaTitle: 'Terms of service | Rapidfix PR LLC.',
      metaDescription: 'Plumbing and repair terms for Rapidfix PR LLC. in Puerto Rico.',
      overline: 'Legal',
      back: 'Back to home',
      updated: `Last updated: ${termsUpdated}`,
      intro: [
        `These terms apply when you hire ${LEGAL_NAME} for plumbing and repairs in Puerto Rico.`,
      ],
      sections: [
        {
          heading: 'Services',
          paragraphs: [
            `${LEGAL_NAME} provides plumbing and repair services in Puerto Rico. That includes emergencies, leaks, pipes, water heaters, drains, and cistern systems. The specific job is described in the estimate.`,
          ],
        },
        {
          heading: 'Estimates',
          paragraphs: [
            'We give you an estimate before the work starts. You see the scope and the price before we begin.',
          ],
        },
        {
          heading: 'Arrival time',
          paragraphs: [
            `Arrival time is a goal. It is not a guarantee unless ${LEGAL_NAME} confirms it in writing.`,
          ],
        },
        {
          heading: 'Cancellation and refunds',
          list: [
            'If you cancel before a technician is dispatched, there is no charge.',
            'Work already done is billed.',
            'The workmanship guarantee is the one stated in the written estimate.',
          ],
        },
        {
          heading: 'Limit of liability',
          paragraphs: [
            `${LEGAL_NAME} is responsible for the work agreed in the estimate. We are not responsible for indirect damages, for problems that were already in the property and were not part of the job, or for delays caused by weather, by being unable to access the property, or by a lack of materials.`,
            'Nothing in these terms limits liability that Puerto Rico law does not allow us to limit.',
          ],
        },
        {
          heading: 'Governing law',
          paragraphs: [
            'These terms are governed by the laws of Puerto Rico.',
          ],
        },
        {
          heading: 'Contact',
          paragraphs: [
            'Questions about these terms:',
            `Mailing address: ${MAILING_ADDRESS}.`,
          ],
          email: true,
        },
      ],
    },
  },
};
