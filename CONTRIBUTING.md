# Contributing

## Setup

You need [Node.js](https://nodejs.org) 22.22.1 or newer, and Git. The Apple Terminal files also need a Mac with the Command Line Tools (`xcode-select --install`) and the [JetBrains Mono](https://www.jetbrains.com/lp/mono/) font.

```bash
npm install
```

`npm install` also sets up the Git hooks, which run [Limon](https://github.com/tedem/limon):

- **pre-commit:** looks for secrets, conflict markers, whitespace errors, large files, a wrong author's address, a lock file that does not fit and a branch name of another form.
- **commit-msg:** checks the message.
- **pre-push:** looks for merges, unfinished or unsigned commits and refused messages, checks a version tag, then runs `npm run check` and `npm test`.

There is no CI: these checks run on your computer only.

- `npm run build`: writes the generated files and `vscode/aven.vsix`.
- `npm run check`: says which generated files do not match `palette.json`, and changes nothing.
- `npm test`: the colors, their contrast, and whether the scripts can be read and compiled.
- `npm run images`: draws the banner, the social preview and the icon of the VS Code extension again. It needs Google Chrome on a Mac.

## Project structure

```text
palette.json             Every color, for light and dark: the only place to change one
build.mjs                Writes the files marked * from palette.json
apple-terminal/
  install.sh             Sets up the profiles, the plugins and the line in ~/.zshrc
  uninstall.sh           Takes the line out and goes back to the earlier profile
  terminal.zsh           The prompt, the commands and the welcome line
  tones.zsh            * The tones of the welcome line
  Aven *.terminal      * The profiles
  profile.swift          Writes the profiles, which hold macOS objects
  aven.swift             The helper that waits for macOS to change between light and dark
  apply.applescript      Gives open windows the profile of the current mode
vscode/
  package.json           The extension
  icon.png               Its icon
  themes/*.json        * The color themes
test/aven.test.js        The tests
.github/assets/          The banner and the social preview; `source/banner.mjs` draws them and the icon
backup/                  Copies of your own settings, made by install.sh; not in the repository
```

### How light and dark switch

`terminal.zsh` starts the helper, `apple-terminal/aven`, when a window opens. The helper runs once for all windows, and when macOS says the appearance has changed, it has Terminal use the other profile. Without the helper, the prompt looks at the appearance each time it is drawn.

## Code

- **One palette:** a color is written in `palette.json` and nowhere else. Commit the generated files together with it.
- **Readable text:** text has a contrast of at least 4.5 on the background, the surface and the current line. The tests hold it there.
- **One folder for each app,** with the full name of the app: `apple-terminal/`, not `terminal/`, since Windows Terminal is another app.
- **Nothing lost:** `install.sh` can run again at any time, and saves what it changes before it changes it.
- **Fast prompt:** what runs before each prompt is kept short; a new window should not feel slower.
- **Both languages:** a message in `terminal.zsh` has an English and a Turkish text.

### Add an app

1. Make a folder with the full name of the app.
2. Add the files to write to `outputs` in `build.mjs`, with colors from `palette.json`.
3. Add the folder to `app` under `type-fits-files` in `limon.config.js`.
4. Add the app to the table in `README.md`, with how to install it, and to `CHANGELOG.md`.

### Try a change in Terminal

Scripts that talk to Terminal have to run inside a Terminal window; from another app, macOS asks for permission first. After a change to `terminal.zsh`, open a new window. After a change to `aven.swift`, run `install.sh` again: it builds the helper and stops the old one.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/), and Limon checks them with its `strict` style.

```text
type: subject

Optional body: why the change was made, wrapped at 72 characters.
```

- **Header:** at most 50 characters. Most commits are the header alone.
- **Subject:** starts with a verb in the imperative ("add", not "added"), lowercase, no trailing period, no _a_, _an_ or _the_.
- **Names keep their spelling:** Aven, Apple Terminal, VS Code, macOS.
- **Code in backticks:** file names, commands, settings and values, such as `palette.json` and `gs`.
- **Say what changed, not where it came from.**
- **American English:** _color_, never _colour_.
- **No scope:** `feat: …`, never `feat(vscode): …`.
- **Breaking changes:** both `!` after the type and a `BREAKING CHANGE:` footer saying how to move on.

To check a message before committing, name the files of the commit:

```bash
echo "fix: raise contrast of muted text" | COMMIT_FILES="palette.json" npx --no limon commit-msg
```

### Types

| Type       | Use for                                                               |
| ---------- | --------------------------------------------------------------------- |
| `feat`     | A new app, command or setting, or a deliberate change to how it looks |
| `fix`      | Something looked or worked wrong, and does not now                    |
| `perf`     | The same behavior, faster                                             |
| `refactor` | The same behavior, in different code                                  |
| `docs`     | Markdown and comments only                                            |
| `test`     | Tests only                                                            |
| `style`    | Formatting of the code only, never the look of the theme              |
| `build`    | Releases, dependencies and `package.json`                             |
| `ci`       | Automation                                                            |
| `chore`    | Anything else: Limon's settings, images, templates, the license       |

### Choosing the type

The type follows what the change does, not which file it touches. Ask, in this order, and take the first answer that fits:

1. Does someone using Aven get something new, or something different on purpose? `feat`
2. Did Aven look or work wrong before, and not now? `fix`
3. Is it the same behavior, only faster? `perf`
4. Is it the same behavior, in different code? `refactor`
5. Is it only documentation, only tests, only formatting? `docs`, `test`, `style`
6. Is it a release, a dependency or the automation? `build`, `ci`
7. Nothing above? `chore`

A color changed for taste is a `feat`; one changed because it could not be read is a `fix`. When a change does two things, make two commits.

## Releases

Each release is a signed tag named after the version (`v0.2.0`) on the commit `build: release 0.2.0`. That commit changes only these files:

- `package.json`, `package-lock.json` and `vscode/package.json`: `version`
- `CHANGELOG.md`: the entries under "Unreleased" move under the new version with its date, and the links at the end follow

| Version | When                                                                 |
| ------- | -------------------------------------------------------------------- |
| major   | A breaking change: a command or setting is gone, or setup is needed again; before `1.0.0`, a minor |
| minor   | A feature                                                            |
| patch   | Only changes and fixes                                               |

`npx limon release` shows the next version and the message of the tag, such as `Features and fixes`; the first one is `Initial release`.

```bash
git tag -s v0.2.0 -m "Features and fixes"
git push origin main v0.2.0
npm run build
gh release create v0.2.0 vscode/aven.vsix --verify-tag --title "v0.2.0" --notes-file notes.md
```

The notes are the entries of `CHANGELOG.md` for that version, followed by the "Full Changelog" link.

Then upload the same `vscode/aven.vsix` to the [Marketplace](https://marketplace.visualstudio.com/manage), with Update in the menu of the extension. Microsoft checks it for a few minutes before it goes live.
