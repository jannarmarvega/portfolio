// Logos for the skill badges. Brand logos come from simple-icons (filled 24×24
// paths); skills without a brand logo get a simple outline glyph instead.
import {
  siJavascript, siTypescript, siPhp, siPython, siKotlin, siDart, siHtml5, siCss, siSass, siGnubash,
  siVuedotjs, siReact, siNextdotjs, siNuxt, siInertia, siTailwindcss, siDaisyui, siPinia, siVite,
  siLaravel, siDjango, siFastapi, siFlask, siNodedotjs, siExpress, siStrapi,
  siMysql, siPostgresql, siMongodb, siSqlite, siPrisma, siSupabase,
  siLangchain, siLanggraph,
  siLeaflet, siGooglemaps, siMapbox, siQgis,
  siIonic, siCapacitor, siApachecordova, siFlutter, siAndroid, siJetpackcompose, siTauri,
  siVercel, siGooglecloud, siDocker, siGithubactions, siTemporal,
  siCodemirror, siChartdotjs, siWordpress, siStripe, siPaypal, siPusher, siGit,
} from 'simple-icons'

// Outline glyphs, drawn with a 2px stroke in the badge's text colour.
const glyph = (path) => ({ path, outline: true })
const g = {
  ai: glyph('M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z'),
  api: glyph('M8 4c-2 0-3 1-3 3v2c0 1.5-1 3-2 3 1 0 2 1.5 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.5 1 3 2 3-1 0-2 1.5-2 3v2c0 2-1 3-3 3'),
  database: glyph('M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'),
  chat: glyph('M4 5h16v11H9l-5 4z'),
  chart: glyph('M3 20h18M7 16v-5M12 16V6M17 16v-8'),
  doc: glyph('M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6'),
  map: glyph('M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'),
  pin: glyph('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'),
  route: glyph('M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7'),
  mobile: glyph('M7 2h10v20H7zM11 18h2'),
  cloud: glyph('M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z'),
  loop: glyph('M4 12a8 8 0 0 1 14-5.3M20 3v4h-4M20 12a8 8 0 0 1-14 5.3M4 21v-4h4'),
  search: glyph('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5'),
  card: glyph('M2 5h20v14H2zM2 10h20M6 15h4'),
  mail: glyph('M3 5h18v14H3zM3 6l9 7 9-7'),
  usb: glyph('M10 2h4v5h-4zM8 7h8v8a4 4 0 0 1-8 0zM12 19v3'),
  video: glyph('M3 6h12v12H3zM15 10l6-3v10l-6-3'),
}

export const skillIcons = {
  // Languages
  'JavaScript': siJavascript,
  'TypeScript': siTypescript,
  'PHP': siPhp,
  'Python': siPython,
  'Kotlin': siKotlin,
  'Dart': siDart,
  'SQL': g.database,
  'HTML5': siHtml5,
  'CSS3 / SCSS': [siCss, siSass],
  'Bash': siGnubash,
  // Stacks
  'VILT Stack (Vue 3, Inertia.js, Laravel, Tailwind)': [siVuedotjs, siInertia, siLaravel, siTailwindcss],
  'MERN Stack (MongoDB, Express, React, Node.js)': [siMongodb, siExpress, siReact, siNodedotjs],
  'Nuxt 3 + Prisma + Supabase': [siNuxt, siPrisma, siSupabase],
  'Next.js + TypeScript': [siNextdotjs, siTypescript],
  // Frontend
  'Vue 3 / Nuxt 4': [siVuedotjs, siNuxt],
  'React': siReact,
  'Next.js': siNextdotjs,
  'Inertia.js': siInertia,
  'Tailwind CSS': siTailwindcss,
  'daisyUI': siDaisyui,
  'Pinia': siPinia,
  'Vite': siVite,
  'SCSS': siSass,
  // Backend
  'PHP (Laravel)': siLaravel,
  'Python (Django, FastAPI, Flask)': [siDjango, siFastapi, siFlask],
  'Node.js': siNodedotjs,
  'Express': siExpress,
  'Strapi': siStrapi,
  'RESTful API Design': g.api,
  'Laravel Octane': siLaravel,
  'Laravel Reverb': siLaravel,
  // Databases
  'MySQL': siMysql,
  'PostgreSQL': siPostgresql,
  'MongoDB': siMongodb,
  'SQLite': siSqlite,
  'Prisma ORM': siPrisma,
  // AI & Automation
  'OpenAI': g.ai,
  'Groq': g.ai,
  'LangChain / LangGraph': [siLangchain, siLanggraph],
  'Laravel Prism': siLaravel,
  'LLM Integration': g.ai,
  'Chatbots': g.chat,
  'Predictive Analysis': g.chart,
  'Automated Reporting': g.doc,
  // Geospatial
  'Leaflet.js': siLeaflet,
  'Google Maps API': siGooglemaps,
  'GIS Mapping': g.map,
  'GeoJSON': g.map,
  'Offline Maps (MBTiles)': siMapbox,
  'GPX': g.route,
  'GNSS / GPS Tracking': g.pin,
  'QGIS': siQgis,
  // Mobile
  'Ionic': siIonic,
  'Capacitor': siCapacitor,
  'Cordova': siApachecordova,
  'Hybrid App Development': g.mobile,
  'Flutter': siFlutter,
  'Android (Jetpack Compose, Room)': [siAndroid, siJetpackcompose],
  'Tauri (Desktop)': siTauri,
  // Cloud & DevOps
  'Vercel': siVercel,
  'Supabase': siSupabase,
  'AWS': g.cloud,
  'Google Cloud': siGooglecloud,
  'Docker': siDocker,
  'GitHub Actions': siGithubactions,
  'CI/CD': g.loop,
  'Temporal': siTemporal,
  // Tools & Libraries
  'CodeMirror': siCodemirror,
  'Chart.js': siChartdotjs,
  'docx': g.doc,
  'WordPress': siWordpress,
  'SEO': g.search,
  'PayMongo': g.card,
  'Stripe': siStripe,
  'PayPal': siPaypal,
  'Email Integration (SMTP / Transactional)': g.mail,
  'Pusher / WebSocket': siPusher,
  'WebUSB / ADB': g.usb,
  'scrcpy': siAndroid,
  'WebCodecs': g.video,
  'Git': siGit,
}

// Near-black or near-white brand colours would vanish on some themes, so
// those logos (and the outline glyphs) use the badge's text colour instead.
function brandColor(hex) {
  if (!hex) return 'currentColor'
  const [r, g2, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lum = 0.2126 * r + 0.7152 * g2 + 0.0722 * b
  return lum < 0.25 || lum > 0.88 ? 'currentColor' : `#${hex}`
}

export function iconsFor(label) {
  const entry = skillIcons[label]
  if (!entry) return []
  return (Array.isArray(entry) ? entry : [entry]).map((icon) => ({
    key: icon.slug || icon.path.slice(0, 12),
    path: icon.path,
    outline: !!icon.outline,
    color: icon.outline ? 'currentColor' : brandColor(icon.hex),
  }))
}
