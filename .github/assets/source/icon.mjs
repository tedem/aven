// Draws the icon of the VS Code extension with the colors in palette.json:
//   npm run icon
// Needs Google Chrome on a Mac.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const file = fileURLToPath(new URL('../../../vscode/icon.png', import.meta.url))
const { light, dark } = JSON.parse(readFileSync(new URL('../../../palette.json', import.meta.url), 'utf8'))

// The icon: an A of two strips, light mode folded over dark mode, on the accent of both.
// The accent of the light mode is also the color of the header in the Marketplace, so the edge
// has a thin line of light: Without it, the lower half would run into the header.

// The corners of an Apple app icon, which bend sooner and more softly than those of `rx`:
// the points of one corner, in units of its radius, turned to all four.
const size = 256
const radius = 58
const corner = [[1.529, 0], [1.088, 0], [0.868, 0], [0.631, 0.075], [0.373, 0.169], [0.169, 0.373], [0.075, 0.631], [0, 0.868], [0, 1.088], [0, 1.529]]
const turns = [(x, y) => [size - x, y], (x, y) => [size - y, size - x], (x, y) => [x, size - y], (x, y) => [y, x]]
const tile = turns.map((turn, i) => {
  const [first, ...rest] = corner.map(([x, y]) => turn(x * radius, y * radius).map((n) => n.toFixed(1)).join(' '))
  return `${i ? 'L' : 'M'}${first}C${rest.join(' ')}`
}).join('') + 'Z'

const strip = (foot, color, more = '') => `<path d="M128 67 ${foot} 189" stroke="${color}" stroke-width="46" stroke-linecap="round" ${more}/>`
const icon = `<!doctype html><style>* { margin: 0 } svg { display: block }</style><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" fill="none">
<defs>
<linearGradient id="accent" x1="0" y1="-.3" x2="0" y2="1"><stop stop-color="${dark.accent}"/><stop offset="1" stop-color="${light.accent}"/></linearGradient>
<linearGradient id="edge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${light.background}" stop-opacity=".45"/><stop offset="1" stop-color="${light.background}" stop-opacity=".25"/></linearGradient>
<filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${size}" height="${size}"><feGaussianBlur stdDeviation="8"/></filter>
<clipPath id="tile"><path d="${tile}"/></clipPath>
</defs>
<path d="${tile}" fill="url(#accent)"/><path d="${tile}" stroke="url(#edge)" stroke-width="4" clip-path="url(#tile)"/>
${strip(184, dark.background)}
${strip(72, dark.background, 'transform="translate(0 5)" opacity=".35" filter="url(#soft)"')}
${strip(72, light.background)}
</svg>`

const folder = mkdtempSync(join(tmpdir(), 'aven-'))
const source = join(folder, 'page.html')
writeFileSync(source, icon)
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless', `--user-data-dir=${join(folder, 'chrome')}`, '--hide-scrollbars', `--window-size=${size},${size}`, '--default-background-color=00000000',
  '--force-device-scale-factor=1', `--screenshot=${file}`, pathToFileURL(source).href,
], { stdio: 'ignore', timeout: 60000 })
rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
