// Generates every theme and the VS Code package from palette.json.
//   node build.mjs           writes them
//   node build.mjs --check   says which ones are out of date, and writes nothing
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const palette = JSON.parse(readFileSync(join(root, 'palette.json'), 'utf8'))

// What to write, by path from the top of the repository.
const outputs = new Map()
const json = (file, data) => outputs.set(file, JSON.stringify(data, null, 2) + '\n')

const none = '#00000000'

// A solid color between two others; share is how much of the second.
const mix = (a, b, share) =>
  '#' + [1, 3, 5].map((i) => {
    const [x, y] = [a, b].map((color) => parseInt(color.slice(i, i + 2), 16))
    return Math.round(x + (y - x) * share).toString(16).padStart(2, '0')
  }).join('')

function workbench(c) {
  // One separator serves buttons on the accent and on the selection, so it lies between them.
  const separator = mix(c.selection, c.accent, 0.55)
  const colors = {
    foreground: c.text,
    descriptionForeground: c.muted,
    disabledForeground: c.faint,
    errorForeground: c.red,
    'icon.foreground': c.muted,
    focusBorder: c.cursor + '99',
    'selection.background': c.selection,
    'widget.shadow': '#00000026',
    'widget.border': c.border,
    'sash.hoverBorder': c.cursor,

    'textLink.foreground': c.accent,
    'textLink.activeForeground': c.accent,
    'textCodeBlock.background': c.surface,
    'textPreformat.foreground': c.green,
    'textPreformat.background': c.surface,
    'textBlockQuote.background': c.surface,
    'textBlockQuote.border': c.cursor,

    'button.background': c.accent,
    'button.foreground': c.background,
    'button.hoverBackground': c.accent + 'e6',
    'button.secondaryBackground': c.selection,
    'button.secondaryForeground': c.text,
    'button.secondaryHoverBackground': mix(c.selection, c.accent, 0.1),
    'button.separator': separator,
    'extensionButton.separator': separator,
    'toolbar.hoverBackground': c.cursor + '33',
    'toolbar.activeBackground': c.cursor + '4d',
    'checkbox.background': c.background,
    'checkbox.foreground': c.accent,
    'checkbox.border': c.border,
    'badge.background': c.accent,
    'badge.foreground': c.background,
    'progressBar.background': c.cursor,

    'input.background': c.background,
    'input.foreground': c.text,
    'input.border': c.border,
    'input.placeholderForeground': c.muted,
    'inputOption.activeBackground': c.selection,
    'inputOption.activeForeground': c.text,
    'inputOption.activeBorder': c.cursor,
    'inputOption.hoverBackground': c.cursor + '33',
    'inputValidation.errorBackground': c.surface,
    'inputValidation.errorBorder': c.red,
    'inputValidation.warningBackground': c.surface,
    'inputValidation.warningBorder': c.yellow,
    'inputValidation.infoBackground': c.surface,
    'inputValidation.infoBorder': c.blue,
    'dropdown.background': c.background,
    'dropdown.listBackground': c.background,
    'dropdown.foreground': c.text,
    'dropdown.border': c.border,

    'scrollbar.shadow': none,
    'scrollbarSlider.background': c.muted + '33',
    'scrollbarSlider.hoverBackground': c.muted + '55',
    'scrollbarSlider.activeBackground': c.muted + '77',

    'list.activeSelectionBackground': c.selection,
    'list.activeSelectionForeground': c.text,
    'list.inactiveSelectionBackground': c.selection + '99',
    'list.inactiveSelectionForeground': c.text,
    'list.focusBackground': c.selection,
    'list.focusForeground': c.text,
    'list.focusOutline': none,
    'list.hoverBackground': c.selection + '55',
    'list.dropBackground': c.cursor + '33',
    'list.highlightForeground': c.accent,
    'list.errorForeground': c.red,
    'list.warningForeground': c.yellow,
    'tree.indentGuidesStroke': c.border,

    'activityBar.background': c.background,
    'activityBar.foreground': c.accent,
    'activityBar.inactiveForeground': c.muted,
    'activityBar.border': none,
    'activityBar.activeBorder': none,
    'activityBarBadge.background': c.accent,
    'activityBarBadge.foreground': c.background,
    'activityBarTop.foreground': c.accent,
    'activityBarTop.inactiveForeground': c.muted,
    'activityBarTop.activeBorder': c.cursor,

    'sideBar.background': c.background,
    'sideBar.foreground': c.muted,
    'sideBar.border': none,
    'sideBarTitle.foreground': c.muted,
    'sideBarSectionHeader.background': c.background,
    'sideBarSectionHeader.foreground': c.text,
    'sideBarSectionHeader.border': none,

    'titleBar.activeBackground': c.background,
    'titleBar.activeForeground': c.muted,
    'titleBar.inactiveBackground': c.background,
    'titleBar.inactiveForeground': c.faint,
    'titleBar.border': none,
    'commandCenter.background': c.background,
    'commandCenter.foreground': c.muted,
    'commandCenter.border': c.border,
    'commandCenter.activeBackground': c.selection,
    'commandCenter.activeForeground': c.text,

    'statusBar.background': c.background,
    'statusBar.foreground': c.muted,
    'statusBar.border': none,
    'statusBar.noFolderBackground': c.background,
    'statusBar.debuggingBackground': c.selection,
    'statusBar.debuggingForeground': c.text,
    // Softer than the selection: A joined item next to the one under the pointer gets it too,
    // and keeps its muted text.
    'statusBarItem.hoverBackground': mix(c.background, c.selection, 0.5),
    'statusBarItem.hoverForeground': c.text,
    'statusBarItem.activeBackground': c.cursor + '4d',
    'statusBarItem.compactHoverBackground': c.cursor + '33',
    'statusBarItem.prominentBackground': c.selection,
    'statusBarItem.prominentForeground': c.text,
    'statusBarItem.prominentHoverBackground': mix(c.selection, c.accent, 0.1),
    'statusBarItem.prominentHoverForeground': c.text,
    'statusBarItem.remoteBackground': c.background,
    'statusBarItem.remoteForeground': c.accent,
    'statusBarItem.errorBackground': c.background,
    'statusBarItem.errorForeground': c.red,
    'statusBarItem.warningBackground': c.background,
    'statusBarItem.warningForeground': c.yellow,

    'editorGroup.border': c.border,
    'editorGroup.dropBackground': c.selection + '80',
    'editorGroupHeader.tabsBackground': c.background,
    'editorGroupHeader.tabsBorder': none,
    'editorGroupHeader.noTabsBackground': c.background,
    'tab.activeBackground': c.background,
    'tab.activeForeground': c.text,
    'tab.activeBorder': none,
    'tab.activeBorderTop': c.cursor,
    'tab.unfocusedActiveBorderTop': c.border,
    'tab.inactiveBackground': c.background,
    'tab.inactiveForeground': c.muted,
    'tab.hoverBackground': c.line,
    'tab.border': none,
    'tab.lastPinnedBorder': c.border,
    'breadcrumb.background': c.background,
    'breadcrumb.foreground': c.muted,
    'breadcrumb.focusForeground': c.text,
    'breadcrumb.activeSelectionForeground': c.accent,
    'breadcrumbPicker.background': c.background,

    'editor.background': c.background,
    'editor.foreground': c.text,
    'editorCursor.foreground': c.cursor,
    'editorLineNumber.foreground': c.faint,
    'editorLineNumber.activeForeground': c.accent,
    'editor.lineHighlightBackground': c.line,
    'editor.lineHighlightBorder': none,
    'editor.selectionBackground': c.selection,
    'editor.inactiveSelectionBackground': c.selection + '99',
    'editor.selectionHighlightBackground': c.selection + '80',
    'editor.wordHighlightBackground': c.selection + '80',
    'editor.wordHighlightStrongBackground': c.selection + 'b3',
    'editor.findMatchBackground': c.yellow + '55',
    'editor.findMatchHighlightBackground': c.yellow + '2b',
    'editor.rangeHighlightBackground': c.line,
    'editor.foldBackground': c.line,
    'editorLink.activeForeground': c.accent,
    'editorWhitespace.foreground': c.border,
    'editorIndentGuide.background1': c.border + '99',
    'editorIndentGuide.activeBackground1': c.faint,
    'editorRuler.foreground': c.border,
    'editorCodeLens.foreground': c.muted,
    'editorInlayHint.background': c.surface,
    'editorInlayHint.foreground': c.muted,
    'editorGhostText.foreground': c.muted,
    'editorBracketMatch.background': c.selection,
    'editorBracketMatch.border': none,
    'editorBracketHighlight.foreground1': c.text,
    'editorBracketHighlight.foreground2': c.blue,
    'editorBracketHighlight.foreground3': c.purple,
    'editorBracketHighlight.foreground4': c.yellow,
    'editorBracketHighlight.foreground5': c.accent,
    'editorBracketHighlight.foreground6': c.green,
    'editorBracketHighlight.unexpectedBracket.foreground': c.red,
    'editorError.foreground': c.red,
    'editorWarning.foreground': c.yellow,
    'editorInfo.foreground': c.blue,
    'editorHint.foreground': c.accent,
    'editorGutter.addedBackground': c.green,
    'editorGutter.modifiedBackground': c.yellow,
    'editorGutter.deletedBackground': c.red,
    'editorOverviewRuler.border': none,
    'editorStickyScroll.background': c.background,
    'editorStickyScrollHover.background': c.line,
    'minimap.background': c.background,

    'editorWidget.background': c.surface,
    'editorWidget.foreground': c.text,
    'editorWidget.border': c.border,
    'editorSuggestWidget.background': c.surface,
    'editorSuggestWidget.border': c.border,
    'editorSuggestWidget.foreground': c.text,
    'editorSuggestWidget.highlightForeground': c.accent,
    'editorSuggestWidget.focusHighlightForeground': c.accent,
    'editorSuggestWidget.selectedBackground': c.selection,
    'editorSuggestWidget.selectedForeground': c.text,
    'editorHoverWidget.background': c.surface,
    'editorHoverWidget.border': c.border,

    'diffEditor.insertedTextBackground': c.green + '2b',
    'diffEditor.removedTextBackground': c.red + '2b',
    'diffEditor.insertedLineBackground': c.green + '14',
    'diffEditor.removedLineBackground': c.red + '14',
    'merge.currentHeaderBackground': c.cursor + '55',
    'merge.currentContentBackground': c.cursor + '22',
    'merge.incomingHeaderBackground': c.blue + '55',
    'merge.incomingContentBackground': c.blue + '22',

    'gitDecoration.addedResourceForeground': c.green,
    'gitDecoration.untrackedResourceForeground': c.green,
    'gitDecoration.modifiedResourceForeground': c.yellow,
    'gitDecoration.stageModifiedResourceForeground': c.yellow,
    'gitDecoration.renamedResourceForeground': c.blue,
    'gitDecoration.deletedResourceForeground': c.red,
    'gitDecoration.conflictingResourceForeground': c.purple,
    'gitDecoration.ignoredResourceForeground': c.faint,

    'panel.background': c.background,
    'panel.border': none,
    'panelTitle.activeForeground': c.text,
    'panelTitle.activeBorder': c.cursor,
    'panelTitle.inactiveForeground': c.muted,
    'peekViewEditor.background': c.surface,
    'peekViewEditor.matchHighlightBackground': c.yellow + '40',
    'peekViewResult.background': c.surface,
    'peekViewResult.selectionBackground': c.selection,
    'peekViewResult.selectionForeground': c.text,
    'peekViewTitle.background': c.surface,
    'peekViewTitleLabel.foreground': c.text,
    'peekViewTitleDescription.foreground': c.muted,
    'peekView.border': c.cursor,

    'menu.background': c.surface,
    'menu.foreground': c.text,
    'menu.selectionBackground': c.selection,
    'menu.selectionForeground': c.text,
    'menu.separatorBackground': c.border,
    'menu.border': c.border,
    'quickInput.background': c.surface,
    'quickInput.foreground': c.text,
    'quickInputList.focusBackground': c.selection,
    'quickInputList.focusForeground': c.text,
    'pickerGroup.foreground': c.accent,
    'pickerGroup.border': c.border,
    'keybindingLabel.background': c.line,
    'keybindingLabel.foreground': c.muted,
    'keybindingLabel.border': c.border,
    'keybindingLabel.bottomBorder': c.border,
    'notifications.background': c.surface,
    'notifications.foreground': c.text,
    'notifications.border': c.border,
    'notificationCenterHeader.background': c.surface,
    'notificationLink.foreground': c.accent,
    'settings.headerForeground': c.text,
    'settings.modifiedItemIndicator': c.cursor,
    'welcomePage.tileBackground': c.surface,

    'terminal.background': c.background,
    'terminal.foreground': c.text,
    'terminal.selectionBackground': c.selection,
    'terminalCursor.foreground': c.cursor,
  }
  for (const [name, value] of Object.entries(c.ansi)) {
    colors[`terminal.ansi${name[0].toUpperCase()}${name.slice(1)}`] = value
  }
  return colors
}

function tokens(c) {
  const rule = (name, scope, foreground, fontStyle) => ({
    name,
    scope,
    settings: { ...(foreground && { foreground }), ...(fontStyle !== undefined && { fontStyle }) },
  })
  return [
    rule('Keyword', ['keyword', 'storage', 'variable.language', 'punctuation.definition.keyword'], c.accent),
    rule('Modifier, such as final and public', ['storage.modifier'], c.purple),
    // Grammars call these modifiers too, but they read as keywords.
    rule('Keyword named as a modifier', [
      'storage.modifier.extends', 'storage.modifier.implements', 'storage.modifier.permits', 'storage.modifier.global',
      'storage.modifier.import', 'storage.modifier.package', 'storage.modifier.const', 'storage.modifier.where',
      'meta.class.identifier.java storage.modifier.java', 'meta.record.header.java storage.modifier.java',
      'meta.import.java storage.modifier.java',
    ], c.accent),
    rule('Operator', ['keyword.operator'], c.text),
    rule('Word operator', [
      'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.logical.python',
      'keyword.operator.wordlike', 'keyword.operator.type.php',
    ], c.accent),
    rule('Function', ['entity.name.function', 'support.function', 'variable.function'], c.blue),
    rule('Type', [
      'entity.name.type', 'entity.name.class', 'entity.other.inherited-class', 'support.class',
      'support.type', 'keyword.other.type.php', 'entity.name.scope-resolution',
    ], c.yellow),
    rule('Namespace', ['entity.name.type.namespace', 'support.other.namespace'], c.text),
    rule('Constant', [
      'constant', 'support.constant', 'variable.other.constant.property', 'variable.other.enummember',
      'keyword.other.unit',
    ], c.orange),
    rule('String', ['string', 'punctuation.definition.string'], c.green),
    rule('Escape and regular expression', ['constant.character.escape', 'string.regexp'], c.purple),
    rule('Text inside strings', ['meta.template.expression', 'meta.embedded', 'source.groovy.embedded'], c.text),
    rule('Variable', ['variable', 'variable.parameter', 'variable.other', 'meta.object-literal.key'], c.red),
    rule('Self reference', ['variable.language', 'variable.language.this'], c.accent),
    rule('Tag', ['entity.name.tag', 'support.class.component'], c.accent),
    rule('Tag punctuation', ['punctuation.definition.tag'], c.muted),
    rule('Attribute', ['entity.other.attribute-name'], c.blue),
    rule('CSS selector', ['entity.other.attribute-name.class.css', 'entity.other.attribute-name.id.css', 'entity.other.attribute-name.class.scss'], c.yellow),
    rule('Property name', ['support.type.property-name', 'support.type.vendored.property-name', 'entity.name.tag.yaml'], c.blue),
    rule('Markdown heading', ['markup.heading', 'entity.name.section'], c.accent, 'bold'),
    rule('Markdown bold', ['markup.bold'], c.strong, 'bold'),
    rule('Markdown italic', ['markup.italic'], undefined, 'italic'),
    rule('Markdown link', ['markup.underline.link', 'string.other.link'], c.blue),
    rule('Markdown code', ['markup.inline.raw', 'markup.fenced_code.block', 'markup.raw'], c.green),
    rule('Markdown quote', ['markup.quote'], c.muted),
    rule('Markdown list', ['punctuation.definition.list.begin.markdown'], c.accent),
    rule('Diff added', ['markup.inserted'], c.green),
    rule('Diff removed', ['markup.deleted'], c.red),
    rule('Diff changed', ['markup.changed'], c.yellow),
    rule('Diff header', ['meta.diff.header', 'meta.diff.range'], c.blue),
    rule('Comment', ['comment', 'punctuation.definition.comment', 'string.quoted.docstring'], c.muted, 'italic'),
    rule('Documentation tag', ['comment keyword', 'comment storage'], c.accent, 'italic'),
    rule('Invalid', ['invalid'], c.red),
  ]
}

const theme = (name, type, c) => ({
  $schema: 'vscode://schemas/color-theme',
  name,
  type,
  semanticHighlighting: true,
  semanticTokenColors: {
    function: c.blue,
    method: c.blue,
    class: c.yellow,
    interface: c.yellow,
    enum: c.yellow,
    struct: c.yellow,
    type: c.yellow,
    typeParameter: c.yellow,
    enumMember: c.orange,
    namespace: c.text,
  },
  colors: workbench(c),
  tokenColors: tokens(c),
})

json('vscode/themes/aven-light.json', theme('Aven Light', 'light', palette.light))
json('vscode/themes/aven-dark.json', theme('Aven Dark', 'dark', palette.dark))

// The tones of the welcome line in Apple Terminal.
const rgb = (hex) => `'2;${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(';')}'`
const list = (tones) => `tones=(${tones.map(rgb).join(' ')})`
outputs.set('apple-terminal/tones.zsh', `# Generated from palette.json by build.mjs.
if [[ $_aven_mode == 'Aven Dark' ]]; then
  ${list(palette.dark.tones)}
else
  ${list(palette.light.tones)}
fi
`)

// The Apple Terminal profiles hold macOS objects, so Swift writes them, on a Mac only.
const profiles = ['Aven Light.terminal', 'Aven Dark.terminal']
const writeProfiles = (folder) =>
  execFileSync('swift', [join(root, 'apple-terminal/profile.swift'), folder], { stdio: 'inherit' })

if (process.argv.includes('--check')) {
  const current = (file) => existsSync(join(root, file)) && readFileSync(join(root, file), 'utf8')
  const stale = [...outputs].filter(([file, text]) => current(file) !== text).map(([file]) => file)
  // Another macOS version may write the same profile with other bytes, so a CI leaves them out.
  if (process.platform === 'darwin' && !process.env.CI) {
    const folder = mkdtempSync(join(tmpdir(), 'aven-'))
    writeProfiles(folder)
    stale.push(
      ...profiles
        .filter((file) => readFileSync(join(folder, file), 'utf8') !== current(`apple-terminal/${file}`))
        .map((file) => `apple-terminal/${file}`),
    )
    rmSync(folder, { recursive: true })
  }
  if (stale.length) {
    console.error(`Out of date:\n${stale.map((file) => `  ${file}`).join('\n')}\nRun: npm run build`)
    process.exit(1)
  }
  console.log('Generated files match palette.json')
  process.exit()
}

for (const [file, text] of outputs) {
  mkdirSync(dirname(join(root, file)), { recursive: true })
  writeFileSync(join(root, file), text)
}
if (process.platform === 'darwin') writeProfiles(join(root, 'apple-terminal'))

// A .vsix is a zip file with two manifests in it.
const out = join(root, 'vscode')
const pkg = JSON.parse(readFileSync(join(out, 'package.json'), 'utf8'))
const stage = mkdtempSync(join(tmpdir(), 'aven-'))
const files = ['package.json', 'README.md', 'LICENSE', 'icon.png', 'themes']
for (const file of files) cpSync(join(out, file), join(stage, 'extension', file), { recursive: true })
writeFileSync(join(stage, '[Content_Types].xml'), `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension=".json" ContentType="application/json"/><Default Extension=".vsixmanifest" ContentType="text/xml"/><Default Extension=".md" ContentType="text/markdown"/><Default Extension=".png" ContentType="image/png"/><Override PartName="/extension/LICENSE" ContentType="text/plain"/></Types>
`)
writeFileSync(join(stage, 'extension.vsixmanifest'), `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="${pkg.name}" Version="${pkg.version}" Publisher="${pkg.publisher}"/>
    <DisplayName>${pkg.displayName}</DisplayName>
    <Description xml:space="preserve">${pkg.description}</Description>
    <Tags>${pkg.keywords.join(',')}</Tags>
    <Categories>${pkg.categories.join(',')}</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="${pkg.engines.vscode}"/>
      <Property Id="Microsoft.VisualStudio.Services.Links.Source" Value="${pkg.repository.url}"/>
      <Property Id="Microsoft.VisualStudio.Services.Links.GitHub" Value="${pkg.repository.url}"/>
      <Property Id="Microsoft.VisualStudio.Services.Links.Support" Value="${pkg.bugs.url}"/>
      <Property Id="Microsoft.VisualStudio.Services.Links.Learn" Value="${pkg.homepage}"/>
      <Property Id="Microsoft.VisualStudio.Services.Branding.Color" Value="${pkg.galleryBanner.color}"/>
      <Property Id="Microsoft.VisualStudio.Services.Branding.Theme" Value="${pkg.galleryBanner.theme}"/>
      <Property Id="Microsoft.VisualStudio.Services.GitHubFlavoredMarkdown" Value="true"/>
    </Properties>
    <License>extension/LICENSE</License>
    <Icon>extension/${pkg.icon}</Icon>
  </Metadata>
  <Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true"/>
    <Asset Type="Microsoft.VisualStudio.Services.Content.License" Path="extension/LICENSE" Addressable="true"/>
    <Asset Type="Microsoft.VisualStudio.Services.Icons.Default" Path="extension/${pkg.icon}" Addressable="true"/>
  </Assets>
</PackageManifest>
`)
const vsix = join(out, 'aven.vsix')
rmSync(vsix, { force: true })
execFileSync('zip', ['-qrX', vsix, '.'], { cwd: stage })
rmSync(stage, { recursive: true })

console.log('Themes built. VS Code package: vscode/aven.vsix')
