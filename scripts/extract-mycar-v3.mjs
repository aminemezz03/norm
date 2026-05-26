import fs from 'node:fs'

const src = 'c:/Users/pc/Downloads/mycar-v3.html'
const h = fs.readFileSync(src, 'utf8')

const sm = h.match(/<style>([\s\S]*?)<\/style>/)
if (!sm) throw new Error('no style block')
let css = sm[1]
css = css.replace(/^body \{/m, 'body.mycar-site {')
fs.writeFileSync(new URL('../src/styles/mycar-v3.css', import.meta.url), css)

const hero = '<!-- ══ HERO ══ -->'
const foot = '<!-- ══ FOOTER ══ -->'
const i = h.indexOf(hero)
const j = h.indexOf(foot)
if (i === -1 || j === -1) throw new Error('markers not found')
const frag = h.slice(i, j).trim()
fs.writeFileSync(new URL('../src/components/landing/mycar-v3-landing.fragment.html', import.meta.url), frag)

console.log('wrote mycar-v3.css', css.length, 'fragment', frag.length)
