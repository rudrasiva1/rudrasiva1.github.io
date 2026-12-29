// Runs after the build: writes the page's HTML into dist/index.html, so that
// search engines and slow connections get the content before the script loads.
import { readFile, rm, writeFile } from 'node:fs/promises'

const { render, profile } = await import('../.ssr/entry-server.js')
let html = await readFile('dist/index.html', 'utf8')
html = html.replace('<div id="root"></div>', () => `<div id="root">${render()}</div>`)

if (profile.siteUrl) {
  const url = profile.siteUrl.replace(/\/$/, '')
  html = html.replace('</head>', () =>
    `  <link rel="canonical" href="${url}/" />
    <meta property="og:url" content="${url}/" />
    <meta property="og:image" content="${url}/share.png" />
  </head>`)
  await writeFile('dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc></url></urlset>\n`)
}
await writeFile('dist/index.html', html)
await rm('.ssr', { recursive: true })
console.log('Page written to dist/index.html')
