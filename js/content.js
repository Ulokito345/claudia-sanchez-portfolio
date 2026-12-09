/* ==========================================================================
   content.js — todas las palabras del portfolio de Claudia Sánchez.
   All the words on the site live here. No layout, no logic.

   Globals defined:
     window.CONTACT   contact details (empty until known)
     window.I18N      { es: {...}, en: {...} }  flat keys, used by data-i18n
     window.PROJECTS  project keys in display order (names/descriptions in I18N)
     window.OUTFITS   the four paper-doll outfits, left to right as on sheet 59
     window.PROPS     the ten object-index cut-outs (from 57, 56 and 47)
     window.PLATES    every artwork, in display order
     window.SHOW_MEDIUM  whether the technique line is printed under the sketches

   PENDIENTE DE CONFIRMAR CON CLAUDIA / TO CONFIRM WITH CLAUDIA
   Los textos describen solo lo que se ve en cada lámina. Antes de publicar conviene que ella
   revise: el texto de "Sobre mí", las frases de proyecto ('proj.*.desc'), el pie de la lámina 44
   y las técnicas ('medium') de las páginas de cuaderno (ocultas hasta que SHOW_MEDIUM sea true).
   ========================================================================== */

/* --------------------------------------------------------------------------
   CONTACTO / CONTACT
   Rellena solo lo que quieras mostrar; lo que se quede vacío ('') no aparece.
   Si todo está vacío, la página muestra "Contacto: próximamente".

     email:      la dirección tal cual        ->  'nombre@ejemplo.com'
     instagram:  el usuario sin @, o la URL    ->  'usuario'
     artstation: el usuario, o la URL completa ->  'usuario'
     linkedin:   la URL completa del perfil    ->  'https://www.linkedin.com/in/usuario'

   Fill in only what you want shown; empty values render nothing.
   -------------------------------------------------------------------------- */
window.CONTACT = {
  email: 'clau.sb.2006@gmail.com',
  instagram: 'claaus.jpg',
  artstation: '',
  linkedin: 'https://www.linkedin.com/in/claudia-s%C3%A1nchez-blandez-774bb9450'
};

/* --------------------------------------------------------------------------
   UI STRINGS
   Placeholders in braces ({n}, {total}, {title}, {name}) are replaced by the page.
   -------------------------------------------------------------------------- */
window.I18N = {
  es: {
    'meta.title': 'Claudia Sánchez — Vis dev y diseño de personajes',
    'meta.description': 'Portfolio de Claudia Sánchez, estudiante de animación: desarrollo visual, diseño de personajes, fondos y color.',
    'skip': 'Saltar al contenido',

    /* Nav */
    'nav.aria': 'Secciones del portfolio',
    'nav.home.aria': 'Claudia Sánchez, volver arriba',
    'nav.personajes': 'Diseño de personajes',
    'nav.visdev': 'Vis dev / concept',
    'nav.fondos': 'Fondos y color',
    'nav.sketch': 'Sketchbook y prints',
    'nav.info': 'Info',
    'nav.personajes.short': 'Personajes',
    'nav.visdev.short': 'Vis dev',
    'nav.fondos.short': 'Fondos',
    'nav.sketch.short': 'Sketchbook',

    /* Language toggle */
    'lang.group.aria': 'Idioma',
    'lang.es': 'ES',
    'lang.en': 'EN',
    'lang.es.aria': 'Ver la página en español',
    'lang.en.aria': 'Ver la página en inglés',

    /* Hero */
    'hero.tagline.a': 'Vis dev · Diseño de personajes',
    'hero.tagline.b': '— Portfolio 2026',
    'hero.collage.aria': 'Recortes de sus propias láminas pegados sobre el nombre: una chica tumbada con su discman, un gato dormido, una guitarra, un mechero, un plato de torrijas y un músico de los setenta.',

    /* Sections */
    'sec.personajes.title': 'Diseño de personajes',
    'sec.personajes.intro': 'Quién es cada uno, cómo se planta y qué se pone: del primer boceto al turnaround.',
    'sec.visdev.title': 'Vis dev / concept',
    'sec.visdev.intro': 'El mundo alrededor del personaje: su cuarto, sus cosas y la luz que les cae encima.',
    'sec.fondos.title': 'Fondos y color',
    'sec.fondos.intro': 'Fondos para cortos y pruebas de luz: un mismo sitio a distintas horas.',
    'sec.sketch.title': 'Sketchbook y prints',
    'sec.sketch.intro': 'Ilustración personal y páginas de cuaderno.',

    /* Projects (shown only as small captions) */
    'proj.verano.name': 'Verano en el pueblo',
    'proj.verano.desc': 'Valeria y un verano en el pueblo, en los 2000.',
    'proj.tony.name': 'Tony Russell 1976',
    'proj.tony.desc': 'Un guitarrista de los setenta.',
    'proj.vampiros.name': 'Familia vampira vegana',
    'proj.vampiros.desc': '',
    'proj.ravera.name': 'Ravera rusa en 1991',
    'proj.ravera.desc': '',
    'proj.sueltos.name': 'Trabajos sueltos',
    'proj.sueltos.desc': 'Personajes que no pertenecen a ningún proyecto.',
    'proj.afterhours.name': 'After Hours',
    'proj.afterhours.desc': 'Fondos para un corto.',
    'proj.urbex.name': 'Urbex',
    'proj.urbex.desc': 'Fondos para un corto.',
    'proj.exploracion.name': 'Exploración de color',
    'proj.exploracion.desc': 'Un mismo decorado, varias luces.',
    'proj.prints.name': 'Prints',
    'proj.prints.desc': 'Ilustración personal.',
    'proj.sketchbook.name': 'Sketchbook',
    'proj.sketchbook.desc': 'Páginas de cuaderno y dibujos en papel.',
    'proj.academico.name': 'Dibujo académico',
    'proj.academico.desc': '',

    /* Plates */
    'plate.abbr': 'Lám.',
    'plate.open.aria': 'Ampliar: {title}',
    'plate.sheet.full': 'Ver la hoja completa',
    'plate.sheet.of': 'Ver hoja: {title}',
    'plate.zoom.hint': 'Toca la imagen para ampliarla',
    'plate.zoom.out': 'Desliza para ver la hoja · toca para salir',
    'plate.zoom.out.y': 'Desliza hacia abajo · toca para salir',

    /* Paper doll (59) */
    'doll.title': 'Recortable: el vestuario de Valeria',
    'doll.instruction': 'Elige un conjunto para vestirla.',
    'doll.group.aria': 'Conjuntos de Valeria',
    'doll.figure.alt': 'Valeria de pie, de tres cuartos y con la barbilla levantada, vestida con: {name}.',

    /* Flip-stack turnarounds (49, 43) */
    'turn.title': 'Turnaround',
    'turn.instruction': 'Arrastra para girar',
    'turn.ruler.aria': 'Vistas del turnaround',
    'turn.frame.aria': 'Vista {n} de {total}',
    'turn.tony.alt': 'Tony Russell de pie en pose neutra, vista {n} de {total} del giro completo.',
    'turn.ravera.alt': 'La ravera de pie en pose neutra, vista {n} de {total} del giro completo.',

    /* Object index (57, 56, 47) */
    'index.title': 'Índice de objetos',
    'index.intro': 'Objetos de dos proyectos, uno a uno.',
    'index.sheets': 'Hojas completas',
    'index.count': '{n} objetos',

    /* Colour tests */
    'lowres.note': 'Prueba de color — baja resolución',
    'variants.label': 'Variantes de luz',
    'variants.tonyroom': 'El cuarto de Tony',
    'variants.tonyroom.note': 'Dos pruebas de color del mismo decorado.',

    /* Viewer */
    'viewer.aria': 'Visor de imágenes',
    'viewer.close': 'Cerrar',
    'viewer.prev': 'Anterior',
    'viewer.next': 'Siguiente',
    'viewer.counter': '{n} / {total}',

    /* Info */
    'info.title': 'Info',
    'about.title': 'Sobre mí',
    'about.text': 'Tengo 20 años y estudio tercero de Animación en UDIT, en Madrid. Me interesan sobre todo el desarrollo visual, el concept art y el diseño de personajes.\n\nMe gusta escribir, crear y desarrollar mis propias ideas e historias, y me interesa especialmente cómo el color, la composición y la atmósfera contribuyen a la narrativa visual. Uno de mis objetivos a largo plazo es especializarme en diseño de color y explorar su papel en la identidad visual de un proyecto.\n\nAhora mismo me centro sobre todo en animación 2D e ilustración, mientras voy explorando poco a poco el mundo del 3D.\n\nFuera de la animación, me gusta aprender idiomas, cantar y tocar todos los instrumentos que puedo.',
    'contact.title': 'Contacto',
    'contact.email': 'Correo',
    'contact.instagram': 'Instagram',
    'contact.artstation': 'ArtStation',
    'contact.linkedin': 'LinkedIn',
    'contact.soon': 'Contacto: próximamente',
    'footer.line': '© 2026 Claudia Sánchez. Todo lo que ves aquí lo he dibujado yo.',
    'footer.top': 'Volver arriba'
  },

  en: {
    'meta.title': 'Claudia Sánchez — Vis dev and character design',
    'meta.description': 'Portfolio of Claudia Sánchez, animation student: visual development, character design, backgrounds and colour.',
    'skip': 'Skip to content',

    /* Nav */
    'nav.aria': 'Portfolio sections',
    'nav.home.aria': 'Claudia Sánchez, back to top',
    'nav.personajes': 'Character design',
    'nav.visdev': 'Vis dev / concept',
    'nav.fondos': 'Backgrounds & colour',
    'nav.sketch': 'Sketchbook & prints',
    'nav.info': 'Info',
    'nav.personajes.short': 'Characters',
    'nav.visdev.short': 'Vis dev',
    'nav.fondos.short': 'Backgrounds',
    'nav.sketch.short': 'Sketchbook',

    /* Language toggle */
    'lang.group.aria': 'Language',
    'lang.es': 'ES',
    'lang.en': 'EN',
    'lang.es.aria': 'View the page in Spanish',
    'lang.en.aria': 'View the page in English',

    /* Hero */
    'hero.tagline.a': 'Vis dev · Character design',
    'hero.tagline.b': '— Portfolio 2026',
    'hero.collage.aria': 'Cut-outs from her own sheets glued onto the name: a girl lying down with her discman, a sleeping cat, a guitar, a lighter, a plate of torrijas and a seventies musician.',

    /* Sections */
    'sec.personajes.title': 'Character design',
    'sec.personajes.intro': 'Who they are, how they stand and what they wear, from first sketch to turnaround.',
    'sec.visdev.title': 'Vis dev / concept',
    'sec.visdev.intro': 'The world around the character: their room, their things and the light that falls on them.',
    'sec.fondos.title': 'Backgrounds & colour',
    'sec.fondos.intro': 'Backgrounds for short films and lighting tests: one place at different hours.',
    'sec.sketch.title': 'Sketchbook & prints',
    'sec.sketch.intro': 'Personal illustration and sketchbook pages.',

    /* Projects (shown only as small captions) */
    'proj.verano.name': 'Verano en el pueblo',
    'proj.verano.desc': 'Valeria and a summer in the village, in the 2000s.',
    'proj.tony.name': 'Tony Russell 1976',
    'proj.tony.desc': 'A seventies guitarist.',
    'proj.vampiros.name': 'Familia vampira vegana',
    'proj.vampiros.desc': 'Vegan vampire family.',
    'proj.ravera.name': 'Ravera rusa en 1991',
    'proj.ravera.desc': 'Russian raver, 1991.',
    'proj.sueltos.name': 'One\u2011offs',
    'proj.sueltos.desc': 'Characters that belong to no project.',
    'proj.afterhours.name': 'After Hours',
    'proj.afterhours.desc': 'Backgrounds for a short film.',
    'proj.urbex.name': 'Urbex',
    'proj.urbex.desc': 'Backgrounds for a short film.',
    'proj.exploracion.name': 'Colour exploration',
    'proj.exploracion.desc': 'One set, several lights.',
    'proj.prints.name': 'Prints',
    'proj.prints.desc': 'Personal illustration.',
    'proj.sketchbook.name': 'Sketchbook',
    'proj.sketchbook.desc': 'Sketchbook pages and drawings on paper.',
    'proj.academico.name': 'Academic drawing',
    'proj.academico.desc': '',

    /* Plates */
    'plate.abbr': 'Pl.',
    'plate.open.aria': 'Enlarge: {title}',
    'plate.sheet.full': 'See the full sheet',
    'plate.sheet.of': 'See sheet: {title}',
    'plate.zoom.hint': 'Tap the image to enlarge it',
    'plate.zoom.out': 'Swipe to see the sheet · tap to exit',
    'plate.zoom.out.y': 'Swipe down · tap to exit',

    /* Paper doll (59) */
    'doll.title': 'Paper doll: Valeria’s wardrobe',
    'doll.instruction': 'Pick an outfit to dress her.',
    'doll.group.aria': 'Valeria’s outfits',
    'doll.figure.alt': 'Valeria standing in three-quarter view with her chin up, wearing: {name}.',

    /* Flip-stack turnarounds (49, 43) */
    'turn.title': 'Turnaround',
    'turn.instruction': 'Drag to turn',
    'turn.ruler.aria': 'Turnaround views',
    'turn.frame.aria': 'View {n} of {total}',
    'turn.tony.alt': 'Tony Russell standing in a neutral pose, view {n} of {total} of the full rotation.',
    'turn.ravera.alt': 'The raver standing in a neutral pose, view {n} of {total} of the full rotation.',

    /* Object index (57, 56, 47) */
    'index.title': 'Object index',
    'index.intro': 'Objects from two projects, one by one.',
    'index.sheets': 'Full sheets',
    'index.count': '{n} objects',

    /* Colour tests */
    'lowres.note': 'Colour test — low res',
    'variants.label': 'Lighting variants',
    'variants.tonyroom': 'Tony’s room',
    'variants.tonyroom.note': 'Two colour tests of the same set.',

    /* Viewer */
    'viewer.aria': 'Image viewer',
    'viewer.close': 'Close',
    'viewer.prev': 'Previous',
    'viewer.next': 'Next',
    'viewer.counter': '{n} / {total}',

    /* Info */
    'info.title': 'Info',
    'about.title': 'About',
    'about.text': 'I’m a 20-year-old third-year Animation student at UDIT in Madrid, with a particular interest in visual development, concept art and character design.\n\nI enjoy writing, creating and developing my own ideas and stories, and I’m particularly interested in how colour, composition and atmosphere contribute to visual storytelling. One of my long-term goals is to specialise in colour design and explore its role in shaping the visual identity of a project.\n\nI’m currently focusing mostly on 2D animation and illustration, while gradually exploring the world of 3D.\n\nOutside of animation, I enjoy learning languages, singing and playing as many instruments as I can.',
    'contact.title': 'Contact',
    'contact.email': 'Email',
    'contact.instagram': 'Instagram',
    'contact.artstation': 'ArtStation',
    'contact.linkedin': 'LinkedIn',
    'contact.soon': 'Contact: coming soon',
    'footer.line': '© 2026 Claudia Sánchez. Everything on this page was drawn by me.',
    'footer.top': 'Back to top'
  }
};

/* --------------------------------------------------------------------------
   PROJECT KEYS (names and one-line descriptions: I18N 'proj.<key>.name' / '.desc')
   -------------------------------------------------------------------------- */
window.PROJECTS = [
  'verano', 'tony', 'vampiros', 'ravera', 'sueltos',
  'afterhours', 'urbex', 'exploracion', 'prints', 'sketchbook', 'academico'
];

/* --------------------------------------------------------------------------
   PAPER DOLL — the four outfits on sheet 59, left to right.
   Also mirrored into I18N as 'doll.outfit.1' … 'doll.outfit.4' (see bottom).
   -------------------------------------------------------------------------- */
window.OUTFITS = [
  {
    id: 'rio',
    name: { es: 'Bikini y toalla', en: 'Bikini and towel' },
    detail: {
      es: 'Bikini verde, pañuelo de lunares y toalla al hombro',
      en: 'Green bikini, polka-dot headscarf, towel over the shoulder'
    }
  },
  {
    id: 'tarde',
    name: { es: 'Camiseta y piratas', en: 'Top and capris' },
    detail: {
      es: 'Camiseta verde oliva y pantalón pirata rosa',
      en: 'Olive top and pink capri trousers'
    }
  },
  {
    id: 'vaquera',
    name: { es: 'Vaquera y gorra', en: 'Denim and cap' },
    detail: {
      es: 'Gorra, camisa vaquera abierta, top de rayas, shorts y zapatillas',
      en: 'Cap, open denim shirt, striped top, shorts and trainers'
    }
  },
  {
    id: 'pijama',
    name: { es: 'Tirantes y rayas', en: 'Camisole and stripes' },
    detail: {
      es: 'Camiseta de tirantes azul, pantalón de rayas de colores y descalza',
      en: 'Blue camisole, candy-striped trousers, barefoot'
    }
  }
];

/* --------------------------------------------------------------------------
   OBJECT INDEX — individual cut-outs from the prop sheets.
   from: catalogue id of the sheet each object is cut from.
   -------------------------------------------------------------------------- */
window.PROPS = [
  /* 57 — objetos de los 2000 */
  {
    id: 'uno', from: '57', project: 'verano',
    name: { es: 'Baraja de UNO', en: 'UNO deck' },
    alt: { es: 'Caja roja de cartas del UNO, algo aplastada.', en: 'A red box of UNO cards, slightly squashed.' }
  },
  {
    id: 'revista', from: '57', project: 'verano',
    name: { es: 'Revista Bravo', en: 'Bravo magazine' },
    alt: { es: 'Revista juvenil Bravo con las esquinas dobladas y pósters en portada.', en: 'A dog-eared Bravo teen magazine with posters on the cover.' }
  },
  {
    id: 'discman', from: '57', project: 'verano',
    name: { es: 'Discman y auriculares', en: 'Discman and headphones' },
    alt: { es: 'Discman morado abierto con un CD dentro y auriculares de diadema con el cable enredado.', en: 'An open purple discman with a CD inside and on-ear headphones on a tangled cable.' }
  },
  {
    id: 'bolsa', from: '57', project: 'verano',
    name: { es: 'Bolsa de playa y toalla', en: 'Beach bag and towel' },
    alt: { es: 'Bolsa de tela de rayas azules con una toalla amarilla de flecos colgando.', en: 'A blue-striped cloth bag with a fringed yellow towel draped over it.' }
  },
  /* 56 — comida del pueblo */
  {
    id: 'macarrones', from: '56', project: 'verano',
    name: { es: 'Macarrones con tomate', en: 'Macaroni in tomato sauce' },
    alt: { es: 'Plato hondo de macarrones con tomate, humeante.', en: 'A steaming bowl of macaroni in tomato sauce.' }
  },
  {
    id: 'bocadillo', from: '56', project: 'verano',
    name: { es: 'Bocadillo en papel de plata', en: 'Sandwich in tin foil' },
    alt: { es: 'Bocadillo de barra a medio desenvolver de su papel de aluminio arrugado.', en: 'A baguette sandwich half unwrapped from crumpled aluminium foil.' }
  },
  {
    id: 'gazpacho', from: '56', project: 'verano',
    name: { es: 'Jarra de gazpacho', en: 'Jug of gazpacho' },
    alt: { es: 'Jarra de cristal llena de gazpacho junto a un vaso servido.', en: 'A glass jug full of gazpacho next to a poured glass.' }
  },
  {
    id: 'torrijas', from: '56', project: 'verano',
    name: { es: 'Torrijas', en: 'Torrijas' },
    note: { es: '', en: 'Spanish-style French toast' },
    alt: { es: 'Plato con tres torrijas espolvoreadas de azúcar.', en: 'A plate of three torrijas, Spanish-style French toast, dusted with sugar.' }
  },
  /* 47 — Tony Russell */
  {
    id: 'mechero', from: '47', project: 'tony',
    name: { es: 'Mechero de Tony', en: 'Tony’s lighter' },
    alt: { es: 'Mechero Zippo marrón, gastado, con «Tony R 71» grabado a mano.', en: 'A worn brown Zippo lighter with “Tony R 71” scratched into it.' }
  },
  {
    id: 'guitarra', from: '47', project: 'tony',
    name: { es: 'Guitarra de Tony', en: 'Tony’s guitar' },
    alt: { es: 'Guitarra eléctrica rojo cereza de doble cuerno, con una pegatina y las iniciales TR rayadas en el cuerpo.', en: 'A cherry-red double-cutaway electric guitar with a sticker and the initials TR scratched into the body.' }
  }
];

/* --------------------------------------------------------------------------
   PLATES — every included artwork, in display order.
   Fields:
     id        catalogue id (string, two digits)
     section   'personajes' | 'visdev' | 'fondos' | 'sketch'
     project   key from PROJECTS (caption subtitle = I18N 'proj.<key>.name') or null
     size      'large' | 'medium' | 'small'
     title     {es,en}
     caption   {es,en}  optional short context line
     alt       {es,en}
     medium    {es,en}  optional
   Optional hints for the builder:
     component 'paperdoll' | 'flipstack'   rendered as an interactive piece
     lowRes    true      small colour test: never enlarged, not clickable, carries the low-res note
     noZoom    true      shown small and not clickable, but NOT low resolution (no note)
     variantOf 'NN'      small lighting variant shown beside master plate NN
     pairWith  'NN'      the two Tony's-room tests form one small pair
     objectIndex true    sheet whose objects are listed in PROPS
     crop      'figure'  crop to the figure's bounding box
     paper     true      photographed paper; candidate for mix-blend-mode: multiply
   -------------------------------------------------------------------------- */
/* Técnica bajo cada dibujo del cuaderno ('medium'). Está deducida de las fotos: ponlo en true
   cuando Claudia haya confirmado cada una. / Technique line under the sketches: inferred from
   the photos, so it stays hidden until confirmed. */
window.SHOW_MEDIUM = false;

window.PLATES = [

  /* ===================== A. DISEÑO DE PERSONAJES ===================== */

  /* Verano en el pueblo */
  {
    id: '58', section: 'personajes', project: 'verano', size: 'large', crop: 'figure',
    title: { es: 'Valeria, diseño final', en: 'Valeria, final design' },
    alt: {
      es: 'Valeria de cuerpo entero: adolescente alta y desgarbada, muy morena, melena castaña ondulada, camiseta rosa de tirantes con dos peces, shorts de rayas y chanclas. Sostiene un cigarro con cara de aburrimiento y tiene un moratón en la rodilla.',
      en: 'Valeria full length: a tall, lanky, sun-tanned teenager with long wavy brown hair, a pink vest top with two fish on it, striped shorts and flip-flops. She holds up a cigarette with a bored look and has a bruise on one knee.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '59', section: 'personajes', project: 'verano', size: 'large', component: 'paperdoll',
    title: { es: 'Vestuario', en: 'Costume sheet' },
    caption: { es: 'Una pose, cuatro conjuntos.', en: 'One pose, four outfits.' },
    alt: {
      es: 'Hoja de vestuario: Valeria repetida cuatro veces en la misma pose, con bikini y toalla, con camiseta verde y piratas rosas, con camisa vaquera y gorra, y con camiseta de tirantes y pantalón de rayas.',
      en: 'Costume sheet: Valeria repeated four times in the same pose, in a bikini with a towel, in a green top and pink capris, in a denim shirt and cap, and in a camisole with striped trousers.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '55', section: 'personajes', project: 'verano', size: 'large',
    title: { es: 'Poses', en: 'Pose sheet' },
    caption: { es: 'Un día de río: agua, sol, toalla y cartas.', en: 'A day at the river: water, sun, towel and cards.' },
    alt: {
      es: 'Cuatro poses de Valeria a color: agachada en una roca tocando el agua del río, tumbada en bikini con gafas de sol, discman y una revista, de pie escurriéndose el pelo con una toalla amarilla a la cintura, y sentada con las piernas cruzadas riéndose a carcajadas con unas cartas en la mano.',
      en: 'Four colour poses of Valeria: crouching on a rock to touch the river, lying in a bikini with sunglasses, a discman and a magazine, standing wringing out her hair with a yellow towel round her waist, and sitting cross-legged, head thrown back laughing, with playing cards in her hand.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '54', section: 'personajes', project: 'verano', size: 'medium',
    title: { es: 'Estudio de siluetas', en: 'Silhouette study' },
    alt: {
      es: 'Siete siluetas negras de la misma chica delgada de pelo rizado: de pie, con la mano en la cadera, fumando, sentada con las piernas cruzadas y tumbada de lado.',
      en: 'Seven black silhouettes of the same slim, curly-haired girl: standing, hand on hip, smoking, sitting cross-legged and lying on her side.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '52', section: 'personajes', project: 'verano', size: 'medium',
    title: { es: 'Bocetos de línea', en: 'Line sketches' },
    alt: {
      es: 'Tres bocetos a línea azul marino de Valeria de pie: dos con camiseta de peces y shorts, uno con la melena suelta y otro con moño, y en el centro uno en bikini con la cabeza echada hacia atrás.',
      en: 'Three navy line sketches of Valeria standing: two in the fish top and shorts, one with her hair down and one with a bun, and between them one in a bikini with her head tipped back.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Tony Russell 1976 */
  {
    id: '48', section: 'personajes', project: 'tony', size: 'large', crop: 'figure',
    title: { es: 'Tony Russell, diseño final', en: 'Tony Russell, final design' },
    alt: {
      es: 'Tony Russell de cuerpo entero, echado hacia atrás con los brazos cruzados y media sonrisa por encima de las gafas de sol. Chaqueta color caramelo, camisa menta abierta y unos pantalones de campana verde oscuro enormes.',
      en: 'Tony Russell full length, leaning back with his arms crossed and smirking over his sunglasses. Caramel jacket, open mint shirt and enormous dark green bell-bottoms.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '49', section: 'personajes', project: 'tony', size: 'large', component: 'flipstack',
    title: { es: 'Turnaround', en: 'Turnaround' },
    alt: {
      es: 'Turnaround de Tony en ocho vistas, de frente, tres cuartos, perfil y espalda, en pose neutra con la chaqueta marrón y los pantalones de campana.',
      en: 'Eight-view turnaround of Tony, front, three-quarter, profile and back, in a neutral pose with his brown jacket and bell-bottoms.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '46', section: 'personajes', project: 'tony', size: 'large',
    title: { es: 'Poses', en: 'Pose sheet' },
    alt: {
      es: 'Tres poses de Tony: tocando una guitarra roja echado hacia atrás, sentado en un taburete de bar encendiéndose un cigarro, y encorvado sobre un amplificador, pensativo, con la mano en la boca.',
      en: 'Three poses of Tony: leaning back as he plays a red guitar, perched on a bar stool lighting a cigarette, and hunched on an amplifier, lost in thought with a hand at his mouth.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '45', section: 'personajes', project: 'tony', size: 'medium',
    title: { es: 'Gestos', en: 'Expressions' },
    alt: {
      es: 'Tres bustos de Tony: enfurruñado con los brazos cruzados, con una sonrisilla mirando por encima de las gafas, y con una sonrisa enorme y la mano en la barbilla.',
      en: 'Three busts of Tony: sulking with his arms crossed, smirking over his glasses, and grinning widely with a hand on his chin.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '44', section: 'personajes', project: 'tony', size: 'large',
    title: { es: 'Evolución del personaje', en: 'Character evolution' },
    caption: {
      es: 'Tres etapas de Tony: disfrazado de león, padre con el bebé a cuestas y, por fin, músico.',
      en: 'Three stages of Tony: in a lion costume, a dad with the baby in a sling and, finally, a musician.'
    },
    alt: {
      es: 'El mismo hombre larguirucho en tres etapas: con un disfraz de león raído, gorro de fiesta y cara de derrota; con melena, un bebé en un fular y un bolso en bandolera; y por fin como músico seguro de sí mismo, con gafas de sol y pantalones de campana.',
      en: 'The same lanky man at three stages: in a shabby lion costume and party hat, looking defeated; long-haired, with a baby in a sling and a shoulder bag; and finally as a self-assured musician in sunglasses and bell-bottoms.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Familia vampira vegana */
  {
    id: '51', section: 'personajes', project: 'vampiros', size: 'large',
    title: { es: 'Familia vampira vegana', en: 'Familia vampira vegana' },
    alt: {
      es: 'Cuatro personajes en fila, de mayor a menor: un vampiro calvo, altísimo y delgado, con chaqueta granate y capa azul marino; una niña de moños morados y colmillitos con un vaso rojo con pajita; un niño pelirrojo de pelo de punta, agachado y con la boca goteando rojo; y un gato gris gordo, panza arriba, relamiéndose.',
      en: 'Four characters lined up from tallest to smallest: a very tall, thin, bald vampire in a burgundy jacket and navy cape; a girl with purple hair buns and small fangs holding a red drink with a straw; a crouching boy with spiky red hair and red dripping from his mouth; and a fat grey cat on its back, licking its lips.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Ravera rusa en 1991 */
  {
    id: '43', section: 'personajes', project: 'ravera', size: 'large', component: 'flipstack',
    title: { es: 'Turnaround', en: 'Turnaround' },
    alt: {
      es: 'Turnaround en ocho vistas de una chica muy delgada con melena verde revuelta, dilataciones en las orejas, gargantilla, camiseta de tirantes gris azulada, minifalda roja con cadena, manguitos de rayas, medias de rejilla rotas y botas marrones.',
      en: 'Eight-view turnaround of a very thin girl with a mass of messy green hair, ear gauges, a choker, a slate-blue camisole, a red mini skirt with a chain, striped arm warmers, torn fishnets and brown boots.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '42', section: 'personajes', project: 'ravera', size: 'medium', crop: 'figure',
    title: { es: 'Pose final', en: 'Final pose' },
    alt: {
      es: 'La ravera de pie con los brazos cruzados y el peso en una cadera, mirando de reojo con desgana. Pelo verde, falda roja, medias de rejilla rotas, botas marrones y un bolso en bandolera.',
      en: 'The raver standing with her arms crossed and her weight on one hip, giving a bored sideways look. Green hair, red skirt, torn fishnets, brown boots and a cross-body bag.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '41', section: 'personajes', project: 'ravera', size: 'small', noZoom: true, crop: 'figure',
    title: { es: 'Paleta alternativa', en: 'Alternative palette' },
    alt: {
      es: 'La misma pose con otra paleta: pelo negro con un mechón lila, camiseta verde oliva, falda magenta y botas azul marino.',
      en: 'The same pose in an alternative palette: black hair with a lilac streak, olive top, magenta skirt and navy boots.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Trabajos sueltos */
  {
    id: '50', section: 'personajes', project: 'sueltos', size: 'medium',
    title: { es: 'Chica mod con gafas', en: 'Mod girl with sunglasses' },
    alt: {
      es: 'Una mujer de estética años sesenta, con las piernas muy abiertas y una mano en la cadera, se baja unas gafas de sol redondas enormes. Jersey negro con plumas moradas en cuello y puños, minifalda marrón de rayas, medias amarillas, tacones granates, bolso y auriculares.',
      en: 'A sixties-styled woman, legs planted wide and one hand on her hip, lowers a pair of huge round sunglasses. Black top with purple feather trim at the neck and cuffs, brown striped mini skirt, yellow tights, burgundy heels, a handbag and headphones.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* ===================== B. VIS DEV / CONCEPT ===================== */

  {
    id: '53', section: 'visdev', project: 'verano', size: 'large',
    title: { es: 'El cuarto de Valeria, clave de luz', en: 'Valeria’s room, light key' },
    caption: { es: 'Luz naranja por las ventanas y la maleta abierta en el suelo.', en: 'Orange light through the windows and an open suitcase on the floor.' },
    alt: {
      es: 'Dormitorio de casa de pueblo dibujado a línea y resuelto en dos tonos: sombra añil y un charco de luz naranja que entra por dos ventanas con cortinas. Cama con un cojín de osito, maleta abierta y cesto de ropa en el suelo, armario, espejo, tocador, radiador y fotos enmarcadas.',
      en: 'A village-house bedroom in line art, resolved in two tones: indigo shadow and a pool of orange light coming through two curtained windows. A bed with a teddy-bear cushion, an open suitcase and a laundry basket on the floor, a wardrobe, a mirror, a dressing table, a radiator and framed photos.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '57', section: 'visdev', project: 'verano', size: 'medium', objectIndex: true,
    title: { es: 'Props: objetos de los 2000', en: 'Props: early-2000s objects' },
    alt: {
      es: 'Hoja de props con cuatro objetos pintados: una caja de UNO, una revista Bravo, un discman morado con auriculares y una bolsa de rayas con una toalla amarilla.',
      en: 'Prop sheet with four painted objects: a box of UNO cards, a Bravo magazine, a purple discman with headphones and a striped bag with a yellow towel.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '56', section: 'visdev', project: 'verano', size: 'medium', objectIndex: true,
    title: { es: 'Props: comida del pueblo', en: 'Props: village food' },
    alt: {
      es: 'Hoja de props con cuatro comidas pintadas: un plato humeante de macarrones con tomate, un bocadillo en papel de aluminio, una jarra y un vaso de gazpacho, y un plato de torrijas.',
      en: 'Prop sheet with four painted dishes: a steaming bowl of macaroni in tomato sauce, a sandwich in aluminium foil, a jug and glass of gazpacho, and a plate of torrijas.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '47', section: 'visdev', project: 'tony', size: 'medium', objectIndex: true,
    title: { es: 'Props de Tony', en: 'Tony’s props' },
    caption: { es: 'El mechero y la guitarra, con sus años encima.', en: 'The lighter and the guitar, both showing their age.' },
    alt: {
      es: 'Dos objetos de Tony: un Zippo marrón gastado con «Tony R 71» grabado y una guitarra eléctrica rojo cereza con una pegatina y las iniciales TR rayadas.',
      en: 'Two of Tony’s belongings: a worn brown Zippo engraved “Tony R 71” and a cherry-red electric guitar with a sticker and the initials TR scratched into it.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '07', section: 'visdev', project: 'exploracion', size: 'large',
    title: { es: 'Vaquero en el cañón', en: 'Cowboy in the canyon' },
    caption: { es: 'De la sombra del cañón al sol.', en: 'Out of the canyon’s shadow into the sun.' },
    alt: {
      es: 'Un vaquero a caballo, visto de espaldas, sale de la sombra morada de un cañón hacia unas agujas de roca naranja al sol, bajo un cielo azul.',
      en: 'A cowboy on horseback, seen from behind, rides out of a canyon’s purple shadow towards sunlit orange rock spires under a blue sky.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '19', section: 'visdev', project: null, size: 'large',
    title: { es: 'Mañana en el cuarto', en: 'Morning in the bedroom' },
    alt: {
      es: 'Interior pintado: un niño duerme en una cama blanca con el brazo colgando por el borde. La habitación está en penumbra, con una cruz de madera en la pared y una ventana luminosa con una maceta, jarrones y una lámpara en el alféizar.',
      en: 'A painted interior: a child asleep in a white bed, one arm hanging over the edge. The room is dim, with a wooden cross on the wall and a bright window with a potted plant, vases and a lamp on the sill.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* ===================== C. FONDOS Y COLOR ===================== */

  {
    id: '04', section: 'fondos', project: 'afterhours', size: 'large',
    title: { es: 'El patio de los jizo', en: 'The jizo courtyard' },
    alt: {
      es: 'Vista en picado del patio de una casa japonesa abarrotado de estatuillas jizo rezando. Las ventanas, de un amarillo encendido, proyectan luz a rayas sobre un suelo rojo anaranjado.',
      en: 'A high-angle view of a Japanese house courtyard crowded with praying jizo statues. Glowing yellow windows throw slatted light across a red-orange floor.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '06', section: 'fondos', project: 'urbex', size: 'large',
    title: { es: 'La cabaña del bosque', en: 'The cabin in the woods' },
    alt: {
      es: 'Una cabaña triangular sobre pilotes en un bosque de otoño, con buzón, una señal redonda con una flecha, veleta y escalera de mano. La enmarcan ramas oscuras y un cartel de madera colgado, sin texto.',
      en: 'An A-frame cabin on stilts in an autumn forest, with a mailbox, a round arrow sign, a weathervane and a ladder. Dark branches and a blank hanging wooden sign frame it.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '05', section: 'fondos', project: 'urbex', size: 'large',
    title: { es: 'Montañas al atardecer', en: 'Mountains at dusk' },
    alt: {
      es: 'Paisaje de dibujos animados: montañas verdes y picudas con nieve en la cima, un camino que serpentea y, a la derecha, un tronco enorme y una roca bajo un cielo dorado. Una sola flor roja.',
      en: 'A cartoon landscape: pointed green mountains with snowy tips, a winding path and, on the right, a huge tree trunk and a rock under a golden sky. A single red flower.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '03', section: 'fondos', project: 'afterhours', size: 'large',
    title: { es: 'Calle y muro', en: 'Street and wall' },
    alt: {
      es: 'Calle vista en contrapicado y con el horizonte torcido: un muro de celosía de hormigón, un poste inclinado y cables contra un cielo turquesa y verde. La calzada es una gran masa casi negra.',
      en: 'A street seen from a low, tilted angle: a patterned breeze-block wall, a leaning pole and power lines against a turquoise and green sky. The road is one large, almost black mass.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Master + variants: fiesta */
  {
    id: '10', section: 'fondos', project: 'exploracion', size: 'large',
    title: { es: 'Fiesta en el campo, hora dorada', en: 'Country party, golden hour' },
    alt: {
      es: 'Una fiesta al aire libre preparada bajo árboles grandes al atardecer: mesas y sillas, un pequeño escenario rosa con banderines y globos, tocones cubiertos con telas y un altavoz. Formas planas sin línea y luz dorada.',
      en: 'An outdoor party laid out under big trees at golden hour: tables and chairs, a small pink stage with bunting and balloons, tree stumps draped in cloth and a speaker stand. Flat, lineless shapes in golden light.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '08', section: 'fondos', project: 'exploracion', size: 'small', lowRes: true, variantOf: '10',
    title: { es: 'Versión noche', en: 'Night version' },
    alt: {
      es: 'La misma fiesta de noche: árboles y mesas en azul, una vela encendida sobre la mesa y luz naranja entrando por la derecha.',
      en: 'The same party at night: trees and tables in blue, a lit candle on the table and orange light coming in from the right.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '09', section: 'fondos', project: 'exploracion', size: 'small', lowRes: true, variantOf: '10',
    title: { es: 'Versión atardecer rosa', en: 'Pink sunset version' },
    alt: {
      es: 'La misma fiesta con un atardecer de rosas, magentas y naranjas, y sombras moradas en los árboles.',
      en: 'The same party under a sunset of pinks, magentas and oranges, with purple shadows in the trees.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Master + variants: caravana */
  {
    id: '13', section: 'fondos', project: 'exploracion', size: 'large',
    title: { es: 'Caravana de noche', en: 'Caravan at night' },
    alt: {
      es: 'Una caravana vista desde arriba, de noche, en un pinar. Tiene las puertas abiertas y la luz cálida del interior cae sobre la hierba; dentro se ve una guitarra, y fuera un osito de peluche sobre un carrito, una pelota, una mesa plegable y una silla.',
      en: 'A caravan seen from above at night in a pine wood. Its doors are open and warm light spills onto the grass; inside there is a guitar, and outside a teddy bear on a toy cart, a ball, a folding table and a chair.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '11', section: 'fondos', project: 'exploracion', size: 'small', lowRes: true, variantOf: '13',
    title: { es: 'Versión azul', en: 'Blue version' },
    alt: {
      es: 'La misma caravana con una luz fría, azul verdosa.',
      en: 'The same caravan in cold blue-green light.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '12', section: 'fondos', project: 'exploracion', size: 'small', lowRes: true, variantOf: '13',
    title: { es: 'Versión roja', en: 'Red version' },
    alt: {
      es: 'La misma caravana bañada en luz roja y naranja, como de hoguera.',
      en: 'The same caravan washed in red and orange light, like a bonfire.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Tony's room pair */
  {
    id: '01', section: 'fondos', project: 'tony', size: 'small', lowRes: true, pairWith: '02',
    title: { es: 'El cuarto de Tony, luz verde', en: 'Tony’s room, green light' },
    alt: {
      es: 'Cuarto de Tony de noche, en morados: sofá, mesa baja con botellas y una lámpara, altavoces y guitarras colgadas en la pared, atravesado por un haz de luz verde.',
      en: 'Tony’s room at night, in purples: a sofa, a low table with bottles and a lamp, speakers and guitars hung on the wall, cut by a shaft of green light.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '02', section: 'fondos', project: 'tony', size: 'small', lowRes: true, pairWith: '01',
    title: { es: 'El cuarto de Tony, luz roja', en: 'Tony’s room, red light' },
    alt: {
      es: 'El mismo cuarto en verde oscuro, atravesado por un haz de luz rosa rojiza.',
      en: 'The same room in dark green, cut by a shaft of pinkish-red light.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* ===================== D. SKETCHBOOK Y PRINTS ===================== */

  {
    id: '21', section: 'sketch', project: 'prints', size: 'large',
    title: { es: 'Circolo Operai', en: 'Circolo Operai' },
    alt: {
      es: 'Escena de calle en un pueblo italiano: dos ancianos con gorra sentados en sillas de plástico rojas contra una pared al sol, uno fumando y apoyado en un bastón, mientras un tercero se asoma desde un portal oscuro. En la pared, una placa: «Circolo Operai G. B. Marini».',
      en: 'A street scene in an Italian village: two old men in caps sit on red plastic chairs against a sunlit wall, one smoking and resting on a walking stick, while a third peers out of a dark doorway. A plaque on the wall reads “Circolo Operai G. B. Marini”.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '20', section: 'sketch', project: 'prints', size: 'medium',
    title: { es: 'Guiño con cámara', en: 'Wink with camera' },
    alt: {
      es: 'Retrato pintado de una chica de trenzas negras largas que guiña un ojo y se estira el labio con un dedo, mientras se tapa el otro ojo con una cámara compacta en cuya pantalla se ve un ojo azul.',
      en: 'A painted portrait of a young woman with long black braids, winking and pulling her lip aside with one finger while holding a compact camera over her other eye; its screen shows a blue eye.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '25', section: 'sketch', project: 'prints', size: 'medium',
    title: { es: 'Abrigo verde', en: 'Green coat' },
    alt: {
      es: 'Retrato de una joven que mira por encima del hombro: moño negro despeinado, cejas decoloradas, un pendiente de perla y un cuello enorme de pelo verde, sobre fondo verde salvia.',
      en: 'A portrait of a young woman glancing over her shoulder: messy black bun, bleached eyebrows, a pearl earring and a huge fuzzy green collar, on a sage-green background.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '26', section: 'sketch', project: 'prints', size: 'medium',
    title: { es: 'Bailarinas en rojo', en: 'Dancers in red' },
    alt: {
      es: 'La misma mujer estilizada, de aire años veinte, dibujada dos veces y enfrentada como en un naipe: maillot de lunares, tacones de aguja y un rosario colgando del tobillo, sobre un fondo rosa con relieve de encaje.',
      en: 'The same elongated, 1920s-looking woman drawn twice and mirrored like a playing card: polka-dot leotard, stiletto heels and a rosary hanging from her ankle, on a pink background embossed like lace.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '16', section: 'sketch', project: 'prints', size: 'medium',
    title: { es: 'Siesta en el sillón', en: 'Siesta in the armchair' },
    alt: {
      es: 'Ilustración plana: una chica de piel azul pálido, tirada boca arriba y atravesada en un sillón azul marino, con la melena naranja colgando hasta el suelo, sobre un fondo de baldosa hidráulica verde azulada.',
      en: 'A flat illustration: a pale-blue girl sprawled on her back across a navy armchair, her long orange hair hanging to the floor, against a teal patterned-tile background.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },
  {
    id: '24', section: 'sketch', project: 'prints', size: 'large',
    title: { es: 'Estudio al atardecer', en: 'Studio at sunset' },
    alt: {
      es: 'Una mujer vista de espaldas, sentada con las piernas cruzadas en una silla de madera, fuma en un estudio de pintura. A su lado hay un caballete y, al fondo, un escritorio con papeles y bocetos clavados en la pared; el sol naranja del atardecer le recorta la espalda desnuda.',
      en: 'A woman seen from behind, sitting cross-legged on a wooden chair, smokes in a painting studio. An easel stands beside her, with a desk of papers and pinned sketches beyond; the orange sunset rim-lights her bare back.'
    },
    medium: { es: 'Digital', en: 'Digital' }
  },

  /* Sketchbook pages */
  {
    id: '30', section: 'sketch', project: 'sketchbook', size: 'medium', paper: true,
    title: { es: 'Músicos y fumadores', en: 'Musicians and smokers' },
    alt: {
      es: 'Página de cuaderno a bolígrafo con tres personajes: un hombre de pelo rizado, de perfil, encendiéndose un cigarro; un guitarrista con sombrero, sentado y fumando; y un saxofonista con barba.',
      en: 'A ballpoint sketchbook page with three characters: a curly-haired man in profile lighting a cigarette, a guitarist in a hat, seated and smoking, and a bearded saxophone player.'
    },
    medium: { es: 'Bolígrafo', en: 'Ballpoint pen' }
  },
  {
    id: '27', section: 'sketch', project: 'sketchbook', size: 'medium', paper: true,
    title: { es: 'Figurines a tinta', en: 'Fashion figures in ink' },
    alt: {
      es: 'Dos mujeres de figurín a tinta negra sobre papel crema: una de perfil, con moño y labios oscuros, y otra de frente, con una melena rizada revuelta y un vestido de corsé en forma de concha.',
      en: 'Two fashion-plate women in black ink on cream paper: one in profile with a bun and dark lips, the other facing front with wild curly hair and a shell-shaped corset dress.'
    },
    medium: { es: 'Tinta', en: 'Ink' }
  },
  {
    id: '39', section: 'sketch', project: 'sketchbook', size: 'medium', paper: true,
    title: { es: 'Apuntes del mercado', en: 'Market notes' },
    alt: {
      es: 'Apuntes a bolígrafo de un mercado cubierto: arriba, gente de pie ante los puestos bajo una estructura de vigas; abajo, un mostrador inclinado lleno de bandejas y un vendedor con gorra.',
      en: 'Ballpoint sketches of an indoor market: above, people standing at the stalls under a girder roof; below, a sloping counter full of trays and a vendor in a cap.'
    },
    medium: { es: 'Bolígrafo', en: 'Ballpoint pen' }
  },
  {
    id: '29', section: 'sketch', project: 'sketchbook', size: 'medium', paper: true,
    title: { es: 'Retrato con rizos', en: 'Portrait with curls' },
    alt: {
      es: 'Retrato a lápiz de una chica con flequillo y pelo rizado, mirada seria, construido con un rayado diagonal marcado.',
      en: 'A pencil portrait of a girl with a fringe and curly hair and a serious gaze, built up with bold diagonal hatching.'
    },
    medium: { es: 'Grafito', en: 'Graphite' }
  },
  {
    id: '35', section: 'sketch', project: 'academico', size: 'medium', paper: true,
    title: { es: 'Bodegón con silla', en: 'Still life with chair' },
    alt: {
      es: 'Bodegón en sanguina y sepia: una silla de madera curvada con una tela colgada del respaldo y, sobre el asiento, una jarra de barro, una manzana y dos libros apilados. La silla está sobre una mesa cubierta con un paño.',
      en: 'A still life in sanguine and sepia: a bentwood chair with a cloth draped over its back and, on the seat, a clay jug, an apple and two stacked books. The chair stands on a cloth-covered table.'
    },
    medium: { es: 'Sanguina y pastel', en: 'Sanguine and pastel' }
  },
  {
    id: '38', section: 'sketch', project: 'academico', size: 'medium',
    title: { es: 'Torso en sanguina', en: 'Torso in sanguine' },
    alt: {
      es: 'Dibujo en sanguina de un torso femenino clásico de escayola, sin cabeza ni brazos, sobre un fondo de telas con pliegues.',
      en: 'A sanguine drawing of a classical female plaster torso, headless and armless, against a background of folded drapery.'
    },
    medium: { es: 'Sanguina', en: 'Sanguine' }
  },
  {
    id: '33', section: 'sketch', project: 'sketchbook', size: 'medium', paper: true,
    title: { es: 'Desnudos en acuarela', en: 'Nudes in watercolour' },
    alt: {
      es: 'Cuatro poses rápidas del natural en acuarela de colores no naturales: una figura de espaldas con los brazos en alto, en violeta y oliva; una tumbada, en naranja y rosa; una de espaldas apoyada en una barra, en rosa; y una sentada e inclinada hacia delante, en azul y ocre.',
      en: 'Four quick life poses in non-naturalistic watercolour: a figure from behind with arms raised, in violet and olive; one lying down, in orange and pink; one from behind leaning on a bar, in pink; and one seated, leaning forward, in blue and ochre.'
    },
    medium: { es: 'Acuarela y lápiz', en: 'Watercolour and pencil' }
  }
];

/* --------------------------------------------------------------------------
   Mirror outfit and prop names into I18N so data-i18n can reach them too:
     'doll.outfit.1' … '.4'  and  'doll.outfit.1.detail' …
     'prop.<id>'  (e.g. 'prop.discman')
   -------------------------------------------------------------------------- */
(function () {
  ['es', 'en'].forEach(function (lang) {
    window.OUTFITS.forEach(function (o, i) {
      window.I18N[lang]['doll.outfit.' + (i + 1)] = o.name[lang];
      window.I18N[lang]['doll.outfit.' + (i + 1) + '.detail'] = o.detail[lang];
    });
    window.PROPS.forEach(function (p) {
      window.I18N[lang]['prop.' + p.id] = p.name[lang];
    });
  });
})();
