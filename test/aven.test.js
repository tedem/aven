import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const json = (file) => JSON.parse(read(file))
const root = new URL('..', import.meta.url)

const palette = json('palette.json')
const modes = Object.entries(palette)

// Contrast as WCAG 2 defines it.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}
// What a color with an alpha, such as #51cab533, looks like on another.
const layer = (top, base) => {
  const alpha = parseInt(top.slice(7), 16) / 255
  const parts = [1, 3, 5].map((i) => {
    const [a, b] = [top, base].map((color) => parseInt(color.slice(i, i + 2), 16))
    return Math.round(b + (a - b) * alpha).toString(16).padStart(2, '0')
  })
  return `#${parts.join('')}`
}

test('both modes name the same colors', () => {
  const names = (mode) => [...Object.keys(mode), ...Object.keys(mode.ansi)].sort()
  assert.deepEqual(names(palette.light), names(palette.dark))
})

test('every color is a six-digit hex value', () => {
  for (const [, mode] of modes) {
    const { ansi, tones, ...colors } = mode
    for (const value of [...Object.values(colors), ...Object.values(ansi), ...tones]) {
      assert.match(value, /^#[0-9a-f]{6}$/)
    }
  }
})

test('text is readable where it is shown', () => {
  for (const [name, mode] of modes) {
    for (const color of ['text', 'muted', 'accent', 'red', 'green', 'yellow', 'blue', 'purple', 'orange']) {
      for (const surface of ['background', 'surface', 'line']) {
        const ratio = contrast(mode[color], mode[surface])
        assert.ok(ratio >= 4.5, `${name}: ${color} on ${surface} is ${ratio.toFixed(2)}, below 4.5`)
      }
    }
  }
})

test('terminal labels can be read, and so can text in their colors', () => {
  for (const [name, { ansi, background }] of modes) {
    for (const [color, ink, least] of [['red', 'white', 3.7], ['green', 'white', 3.7], ['blue', 'white', 3.7], ['yellow', 'black', 4.5]]) {
      const label = contrast(ansi[ink], ansi[color])
      assert.ok(label >= least, `${name}: ${ink} on ${color} is ${label.toFixed(2)}, below ${least}`)
      const text = contrast(ansi[color], background)
      assert.ok(text >= 4.1, `${name}: ${color} on the background is ${text.toFixed(2)}, below 4.1`)
    }
  }
})

test('bright terminal colors are those of the editor', () => {
  for (const [name, mode] of modes) {
    for (const [bright, color] of Object.entries({
      brightRed: 'red', brightGreen: 'green', brightYellow: 'yellow',
      brightBlue: 'blue', brightMagenta: 'purple', brightCyan: 'accent',
    })) {
      assert.equal(mode.ansi[bright], mode[color], `${name}: ${bright}`)
    }
  }
})

test('the line in a split button shows on both kinds of button', () => {
  for (const mode of ['light', 'dark']) {
    const { colors } = json(`vscode/themes/aven-${mode}.json`)
    for (const button of ['button.background', 'button.secondaryBackground']) {
      const ratio = contrast(colors['button.separator'], colors[button])
      assert.ok(ratio >= 1.8, `${mode}: the line on ${button} is ${ratio.toFixed(2)}, below 1.8`)
    }
    assert.ok(contrast(colors['button.secondaryForeground'], colors['button.secondaryHoverBackground']) >= 4.5)
  }
})

test('a highlighted item in the status bar can be read', () => {
  for (const mode of ['light', 'dark']) {
    const { colors } = json(`vscode/themes/aven-${mode}.json`)
    for (const state of ['prominent', 'prominentHover']) {
      const [text, background] = ['Foreground', 'Background'].map((part) => colors[`statusBarItem.${state}${part}`])
      assert.ok(text && background, `${mode}: ${state} has no color, so VS Code puts its own there`)
      const ratio = contrast(text, background)
      assert.ok(ratio >= 4.5, `${mode}: ${state} is ${ratio.toFixed(2)}, below 4.5`)
    }
  }
})

test('items in the status bar can be read while the pointer is on them', () => {
  for (const mode of ['light', 'dark']) {
    const { colors } = json(`vscode/themes/aven-${mode}.json`)
    const background = colors['statusBarItem.hoverBackground']
    const text = colors['statusBarItem.hoverForeground']
    assert.ok(text, `${mode}: no color for the text, so VS Code keeps the muted one`)
    // Joined items, such as the branch and its sync button, light up together: The one under the
    // pointer gets a second color on top, and the one next to it keeps the text of the bar.
    const joined = layer(colors['statusBarItem.compactHoverBackground'], background)
    for (const [name, front, back] of [
      ['an item', text, background],
      ['a joined item', text, joined],
      ['the item next to it', colors['statusBar.foreground'], background],
    ]) {
      const ratio = contrast(front, back)
      assert.ok(ratio >= 4.5, `${mode}: ${name} is ${ratio.toFixed(2)}, below 4.5`)
    }
  }
})

test('VS Code lists the themes that are built', () => {
  const { contributes, version } = json('vscode/package.json')
  for (const { label, path } of contributes.themes) {
    assert.equal(json(`vscode/${path}`).name, label)
  }
  assert.equal(version, json('package.json').version)
})

for (const [shell, files] of [
  ['bash', ['apple-terminal/install.sh', 'apple-terminal/uninstall.sh']],
  ['zsh', ['apple-terminal/terminal.zsh', 'apple-terminal/tones.zsh']],
]) {
  const missing = spawnSync(shell, ['-c', 'true']).error
  for (const file of files) {
    test(`${shell} can read ${file}`, { skip: missing && `${shell} is not installed` }, () => {
      const { status, stderr } = spawnSync(shell, ['-n', file], { cwd: root, encoding: 'utf8' })
      assert.equal(status, 0, stderr)
    })
  }
}

test('Swift files compile', { skip: process.platform !== 'darwin' && 'needs macOS' }, () => {
  for (const file of ['apple-terminal/aven.swift', 'apple-terminal/profile.swift']) {
    const { status, stderr } = spawnSync('swiftc', ['-typecheck', file], { cwd: root, encoding: 'utf8' })
    assert.equal(status, 0, stderr)
  }
})
