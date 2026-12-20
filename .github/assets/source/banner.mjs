// Draws banner.png (scale 2) and social-preview.png (scale 1) with the colors in palette.json:
//   npm run images
// Needs Google Chrome on a Mac and the JetBrains Mono font.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const assets = fileURLToPath(new URL('..', import.meta.url))
const { light, dark } = JSON.parse(readFileSync(new URL('../../../palette.json', import.meta.url), 'utf8'))

const terminal = (c, name) => {
  const span = (color, text, bold) => `<span style="color:${c[color]}${bold ? ';font-weight:700' : ''}">${text}</span>`
  const prompt = `${span('accent', 'aven', true)} ${span('blue', 'main')} ${span('yellow', '±2')} ${span('accent', '❯')} `
  const lines = [
    `<i>${c.tones.map((tone) => `<b style="background:${tone}"></b>`).join('')}</i>  ${span('strong', 'aven', true)}  ${span('muted', 'Sunday, December 20')}`,
    '',
    prompt + span('green', 'gs'),
    `${span('blue', 'main')}  ${span('muted', 'origin/main · 1 ahead')}`,
    `${span('green', 'A')}  themes.json`,
    ` ${span('yellow', 'M')} README.md`,
    '',
    prompt + `${span('red', 'gti')} push`,
    'zsh: command not found: gti',
    '',
    `${prompt}<u style="background:${c.accent}"></u>`,
  ]
  return `<div class="window ${name}" style="background:${c.background};color:${c.text}"><header><s style="background:#ff5f57"></s><s style="background:#febc2e"></s><s style="background:#28c840"></s></header><pre>${lines.join('\n')}</pre></div>`
}

const html = `<!doctype html><meta charset="utf-8"><style>
* { margin: 0; box-sizing: border-box }
body { width: 1280px; height: 640px; overflow: hidden; position: relative; font-family: 'JetBrains Mono', monospace; background: ${light.tones[0]} }
.bands { position: absolute; inset: 0; display: flex }
.bands div { flex: 1 } .bands div:first-child { flex: 0 0 440px }
h1 { position: absolute; left: 60px; top: 60px; font-size: 76px; line-height: 1; letter-spacing: -4px; color: #fff }
p { position: absolute; left: 60px; bottom: 60px; width: 350px; font-size: 27px; line-height: 1.4; letter-spacing: -.6px; font-weight: 500; color: #fff }
.window { position: absolute; width: 560px; height: 420px; border-radius: 14px; box-shadow: 0 24px 60px rgb(0 40 34 / .35) }
.light { left: 470px; top: 54px } .dark { left: 666px; top: 166px }
header { display: flex; gap: 9px; padding: 18px 20px 14px } s { width: 13px; height: 13px; border-radius: 50% }
pre { font: 18px/30px 'JetBrains Mono', monospace; padding: 4px 24px }
i { display: inline-flex; vertical-align: -5px } i b { width: 18px; height: 24px }
u { display: inline-block; width: 11px; height: 22px; vertical-align: -4px }
</style><div class="bands">${light.tones.map((tone) => `<div style="background:${tone}"></div>`).join('')}</div>
<h1>Aven</h1><p>A quiet aqua theme, light and dark, for Apple Terminal and VS&nbsp;Code</p>
${terminal(light, 'light')}${terminal(dark, 'dark')}`

const folder = mkdtempSync(join(tmpdir(), 'aven-'))
const page = join(folder, 'banner.html')
writeFileSync(page, html)
for (const [file, scale] of [['banner.png', 2], ['social-preview.png', 1]]) {
  execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless', `--user-data-dir=${join(folder, 'chrome')}`, '--hide-scrollbars', '--window-size=1280,640',
    `--force-device-scale-factor=${scale}`, `--screenshot=${join(assets, file)}`, pathToFileURL(page).href,
  ], { stdio: 'ignore', timeout: 60000 })
}
rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
