// ── LANGUAGE ─────────────────────────────────────────────────────────────────
// Change this to switch the entire site: 'es' | 'en'
const LANG = 'es';
// ─────────────────────────────────────────────────────────────────────────────

const content = {

  es: {
    meta: {
      title: 'Excavar Ingeniería — Infraestructura Vial',
      description: 'Ingeniería civil especializada en construcción y diseño de infraestructura vial.',
      lang: 'es',
    },
    nav: {
      about:    'Nosotros',
      services: 'Servicios',
      projects: 'Proyectos',
      contact:  'Contacto',
    },
    hero: {
      tag:      'Ingeniería Civil · Infraestructura Vial',
      title:    'Construimos',
      accent:   'el camino',
      title2:   'que conecta.',
      subtitle: 'Especialistas en diseño y construcción de infraestructura vial. Carreteras, autopistas y obras de tierra con estándares de clase mundial.',
      cta1:     'Ver Proyectos',
      cta2:     'Contactar',
      stats: [
        { num: '15+',   label: 'Años de experiencia' },
        { num: '200km', label: 'Vías construidas'    },
        { num: '40+',   label: 'Proyectos completados' },
      ],
    },
    about: {
      label:  '// sobre nosotros',
      title:  'Ingeniería con propósito',
      body: [
        'Excavar Ingeniería nació de la convicción de que la infraestructura vial es el motor del desarrollo. Con más de 15 años en el sector, hemos ejecutado proyectos de pavimentación, terracería y supervisión en regiones desafiantes del país.',
        'Nuestro equipo combina experiencia de campo con herramientas modernas de topografía, diseño geométrico y control de calidad para entregar obras que perduran.',
        'Trabajamos con entidades públicas, contratistas y fondos de inversión, adaptándonos a los requerimientos técnicos y normativos de cada proyecto.',
      ],
      specs: [
        { key: 'Especialidad',       val: 'Infraestructura Vial'    },
        { key: 'Normativa',          val: 'INVIAS / AASHTO'         },
        { key: 'Software',           val: 'Civil 3D · HEC-RAS'      },
        { key: 'Topografía',         val: 'GPS RTK · Drones'        },
        { key: 'Control',            val: 'Laboratorio en campo'    },
        { key: 'Zona de operación',  val: 'Nacional'                },
      ],
    },
    services: {
      label:  '// servicios',
      title:  'Lo que hacemos',
      desc:   'Desde el estudio de suelos hasta la entrega final, cubrimos todas las etapas de un proyecto vial.',
      items: [
        { title: 'Diseño Geométrico Vial',    desc: 'Trazado horizontal y vertical, sección transversal, radios de curvatura y señalización según norma.' },
        { title: 'Movimiento de Tierras',     desc: 'Cortes, rellenos, balances de masa y compactación con control de densidad en campo.' },
        { title: 'Construcción de Pavimentos', desc: 'Subbase, base granular, carpeta asfáltica y concreto rígido. Control de temperatura y mezclas.' },
        { title: 'Topografía y Replanteo',    desc: 'Levantamientos con GPS RTK y drones, modelos digitales de terreno y replanteo de obra.' },
        { title: 'Supervisión de Obras',      desc: 'Interventoría técnica, control de calidad, seguimiento de cronograma y reportes de avance.' },
        { title: 'Estudios y Diseños',        desc: 'Estudios de suelos, hidrología, diseño de drenajes, obras de arte y presupuestos de obra.' },
      ],
    },
    projects: {
      label:  '// proyectos',
      title:  'Obras ejecutadas',
      desc:   'Algunos proyectos representativos de nuestra trayectoria.',
      items: [
        { tag: 'Pavimentación · 2023',       title: 'Vía terciaria municipio de Pueblo Rico',      desc: '18 km de pavimento flexible en zona montañosa. Movimiento de 120,000 m³ de material.' },
        { tag: 'Diseño y Construcción · 2022', title: 'Corredor vial departamental — Risaralda',   desc: '32 km de rehabilitación de carretera secundaria. Diseño geométrico y obras de drenaje.' },
        { tag: 'Supervisión · 2021',          title: 'Terracería proyecto minero — Chocó',          desc: 'Interventoría de 45 km de vía de acceso a proyecto minero. Control de compactación y drenaje.' },
        { tag: 'Diseño · 2020',               title: 'Urbanismo vial zona industrial',              desc: 'Diseño de pavimento rígido para zona industrial. 8,500 m² de concreto hidráulico.' },
        { tag: 'Drenaje · 2019',              title: 'Sistema de drenaje vial — Caldas',            desc: 'Diseño y construcción de cunetas, alcantarillas y box coulvert en vía secundaria.' },
        { tag: 'Topografía · 2018',           title: 'Levantamiento topográfico corredor vial',     desc: '52 km de levantamiento con GPS RTK. Modelo digital de terreno para diseño de variante.' },
      ],
    },
    contact: {
      label:       '// contacto',
      title:       'Hablemos de\nsu proyecto',
      desc:        'Cuéntenos sobre su obra. Respondemos en menos de 24 horas.',
      form: {
        name:        'Nombre',
        namePh:      'Su nombre',
        email:       'Correo',
        emailPh:     'correo@empresa.com',
        msg:         'Mensaje',
        msgPh:       'Cuéntenos sobre su proyecto...',
        submit:      'ENVIAR MENSAJE',
        submitted:   'ENVIADO',
      },
    },
    footer: {
      copy:    'Excavar Ingeniería · Todos los derechos reservados',
      tagline: 'Diseñado con precisión',
    },
    bg: {
      status:    'SISTEMA ACTIVO',
      company:   'EXCAVAR INGENIERIA',
      telemetry: 'TELEMETRIA EN VIVO',
      load:      'CARGA',
      depth:     'PROF',
      speed:     'VELOC',
      temp:      'TEMP',
      labels: [
        'VISTA LATERAL  1:50',
        'VISTA FRONTAL  1:50',
        'DATOS OPERACION',
        'BOOM 4.2m / STICK 2.7m',
        'ANCHO PISTA  2.70m',
        'ALTURA TOTAL  5.40m',
      ],
      phases: ['ALCANCE','EXCAVACION','ELEVACION','GIRO','DESCARGA','RETORNO'],
    },
  },

  // ── ENGLISH ──────────────────────────────────────────────────────────────
  en: {
    meta: {
      title: 'Excavar Engineering — Road Infrastructure',
      description: 'Civil engineering specialized in road infrastructure construction and design.',
      lang: 'en',
    },
    nav: {
      about:    'About',
      services: 'Services',
      projects: 'Projects',
      contact:  'Contact',
    },
    hero: {
      tag:      'Civil Engineering · Road Infrastructure',
      title:    'We build',
      accent:   'the road',
      title2:   'that connects.',
      subtitle: 'Specialists in road infrastructure design and construction. Highways, roads and earthworks to world-class standards.',
      cta1:     'View Projects',
      cta2:     'Contact Us',
      stats: [
        { num: '15+',   label: 'Years of experience'    },
        { num: '200km', label: 'Roads built'            },
        { num: '40+',   label: 'Projects completed'     },
      ],
    },
    about: {
      label:  '// about us',
      title:  'Engineering with purpose',
      body: [
        'Excavar Engineering was founded on the conviction that road infrastructure is the engine of development. With over 15 years in the industry, we have delivered paving, earthworks and supervision projects in challenging regions across the country.',
        'Our team combines field experience with modern tools — topography, geometric design and quality control — to deliver works that last.',
        'We work with public entities, contractors and investment funds, adapting to the technical and regulatory requirements of each project.',
      ],
      specs: [
        { key: 'Specialty',      val: 'Road Infrastructure'    },
        { key: 'Standards',      val: 'INVIAS / AASHTO'        },
        { key: 'Software',       val: 'Civil 3D · HEC-RAS'     },
        { key: 'Survey',         val: 'GPS RTK · Drones'       },
        { key: 'QC',             val: 'On-site laboratory'     },
        { key: 'Coverage',       val: 'Nationwide'             },
      ],
    },
    services: {
      label:  '// services',
      title:  'What we do',
      desc:   'From soil studies to final handover, we cover every stage of a road project.',
      items: [
        { title: 'Geometric Road Design',    desc: 'Horizontal and vertical alignment, cross-section, curve radii and signage per standard.' },
        { title: 'Earthworks',               desc: 'Cuts, fills, mass balance and compaction with on-site density control.' },
        { title: 'Pavement Construction',    desc: 'Subbase, granular base, asphalt and rigid concrete. Temperature and mix control.' },
        { title: 'Survey & Stakeout',        desc: 'GPS RTK and drone surveys, digital terrain models and construction stakeout.' },
        { title: 'Site Supervision',         desc: 'Technical inspection, quality control, schedule tracking and progress reports.' },
        { title: 'Studies & Design',         desc: 'Soil studies, hydrology, drainage design, structures and cost estimates.' },
      ],
    },
    projects: {
      label:  '// projects',
      title:  'Completed works',
      desc:   'A selection of representative projects from our portfolio.',
      items: [
        { tag: 'Paving · 2023',          title: 'Tertiary road — Pueblo Rico municipality', desc: '18 km of flexible pavement in mountainous terrain. 120,000 m³ of material moved.' },
        { tag: 'Design & Build · 2022',  title: 'Departmental road corridor — Risaralda',   desc: '32 km of secondary road rehabilitation. Geometric design and drainage works.' },
        { tag: 'Supervision · 2021',     title: 'Earthworks — Mining project, Chocó',       desc: 'Inspection of 45 km access road to mining project. Compaction and drainage control.' },
        { tag: 'Design · 2020',          title: 'Industrial zone road network',              desc: 'Rigid pavement design for industrial zone. 8,500 m² of hydraulic concrete.' },
        { tag: 'Drainage · 2019',        title: 'Road drainage system — Caldas',            desc: 'Design and construction of ditches, culverts and box culverts on secondary road.' },
        { tag: 'Survey · 2018',          title: 'Topographic survey — road corridor',       desc: '52 km GPS RTK survey. Digital terrain model for bypass design.' },
      ],
    },
    contact: {
      label:       '// contact',
      title:       'Let\'s talk about\nyour project',
      desc:        'Tell us about your project. We respond within 24 hours.',
      form: {
        name:        'Name',
        namePh:      'Your name',
        email:       'Email',
        emailPh:     'email@company.com',
        msg:         'Message',
        msgPh:       'Tell us about your project...',
        submit:      'SEND MESSAGE',
        submitted:   'SENT',
      },
    },
    footer: {
      copy:    'Excavar Engineering · All rights reserved',
      tagline: 'Built with precision',
    },
    bg: {
      status:    'SYSTEM ACTIVE',
      company:   'EXCAVAR ENGINEERING',
      telemetry: 'LIVE TELEMETRY',
      load:      'LOAD',
      depth:     'DEPTH',
      speed:     'SPEED',
      temp:      'TEMP',
      labels: [
        'SIDE VIEW  1:50',
        'FRONT VIEW  1:50',
        'OPERATION DATA',
        'BOOM 4.2m / STICK 2.7m',
        'TRACK WIDTH  2.70m',
        'TOTAL HEIGHT  5.40m',
      ],
      phases: ['REACH','EXCAVATION','LIFT','SWING','DUMP','RETURN'],
    },
  },
};
