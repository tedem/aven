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

// The icon: an A made of lines of code, in the colors of the dark theme.
// Its edge is the accent, which stays visible on a hovered or selected row in both modes.
const pale = light.tones[4]
const code = [
  [106, 42, 44, pale],
  [90, 78, 34, dark.blue], [132, 78, 34, pale],
  [74, 114, 40, pale], [142, 114, 40, dark.yellow],
  [58, 150, 140, dark.accent],
  [42, 186, 46, dark.purple], [168, 186, 46, pale],
]
const icon = `<!doctype html><style>* { margin: 0 } svg { display: block }</style><svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
<rect width="256" height="256" rx="56" fill="${light.accent}"/>${code.map(([x, y, width, color]) => `<rect x="${x}" y="${y}" width="${width}" height="26" rx="13" fill="${color}"/>`).join('')}</svg>`

const folder = mkdtempSync(join(tmpdir(), 'aven-'))
const source = join(folder, 'page.html')
writeFileSync(source, icon)
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless', `--user-data-dir=${join(folder, 'chrome')}`, '--hide-scrollbars', '--window-size=256,256', '--default-background-color=00000000',
  '--force-device-scale-factor=1', `--screenshot=${file}`, pathToFileURL(source).href,
], { stdio: 'ignore', timeout: 60000 })
rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
