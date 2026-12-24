# Contributing

The [shared contributing rules](https://github.com/tedem/.github/blob/main/CONTRIBUTING.md) hold here: signing, commit messages, writing style, types, branches, pull requests, and releases. This file adds only what this project needs.

## Setup

You need [Node.js](https://nodejs.org) 22.22.1 or newer, and Git. The Apple Terminal files also need a Mac with the Command Line Tools (`xcode-select --install`) and the [JetBrains Mono](https://www.jetbrains.com/lp/mono/) font.

```bash
npm install
```

`npm install` also sets up the Git hooks, which run [Solo](https://github.com/tedem/solo) with the settings in `solo.config.js`:

- **pre-commit:** looks for secrets, conflict markers, whitespace errors, large files, a wrong author's address, a lock file that doesn't fit, and a branch name of another form. It also checks the writing style of the lines a commit adds to Markdown and text files.
- **commit-msg:** checks the message.
- **pre-push:** stops a push that rewrites `main`, looks for merges, unfinished or unsigned commits, and refused messages, checks a version tag, then runs `npm run check` and `npm test`.

`npm install` also writes `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` for AI agents. None of them is in the repository.

There is no CI: These checks run on your computer only.

- `npm run build`: writes the generated files and `vscode/aven.vsix`.
- `npm run check`: says which generated files don't match `palette.json`, and changes nothing.
- `npm test`: the colors, their contrast, and whether the scripts can be read and compiled.
- `npm run icon`: draws the icon of the VS Code extension again, with the colors in `palette.json`. It needs Google Chrome on a Mac.

## Project structure

```text
palette.json             Every color, for light and dark: the only place to change one
build.mjs                Writes the files marked * from palette.json
apple-terminal/
  install.sh             Sets up the profiles, the plugins, and the line in ~/.zshrc
  uninstall.sh           Takes the line out and goes back to the earlier profile
  terminal.zsh           The prompt, the commands, and the welcome line
  tones.zsh            * The tones of the welcome line
  Aven *.terminal      * The profiles
  profile.swift          Writes the profiles, which hold macOS objects
  aven.swift             The helper that waits for macOS to change between light and dark
  apply.applescript      Gives open windows the profile of the current mode
solo.config.js           The checks of commits and pushes
vscode/
  package.json           The extension
  icon.png               Its icon; `.github/assets/source/icon.mjs` draws it
  themes/*.json        * The color themes
test/aven.test.js        The tests
.github/assets/          The social preview; `banner.png` is the same picture, and the page in the Marketplace shows it
backup/                  Copies of your own settings, made by install.sh; not in the repository
```

### How light and dark switch

`terminal.zsh` starts the helper, `apple-terminal/aven`, when a window opens. The helper runs once for all windows, and when macOS says the appearance has changed, it has Terminal use the other profile. Without the helper, the prompt looks at the appearance each time it is drawn.

## Code

- **One palette:** A color is written in `palette.json` and nowhere else. Commit the generated files together with it.
- **Readable text:** Text has a contrast of at least 4.5 on the background, the surface, and the current line. The tests hold it there.
- **One folder for each app,** with the full name of the app: `apple-terminal/`, not `terminal/`, since Windows Terminal is another app.
- **Nothing lost:** `install.sh` can run again at any time, and saves what it changes before it changes it.
- **Fast prompt:** What runs before each prompt is kept short; a new window shouldn't feel slower.
- **Both languages:** A message in `terminal.zsh` has an English and a Turkish text.

### Add an app

1. Make a folder with the full name of the app.
2. Add the files to write to `outputs` in `build.mjs`, with colors from `palette.json`.
3. Add the folder to `app` under `type-fits-files` in `solo.config.js`.
4. Add the app to the table in `README.md`, with how to install it.

### Try a change in Terminal

Scripts that talk to Terminal have to run inside a Terminal window; from another app, macOS asks for permission first. After a change to `terminal.zsh`, open a new window. After a change to `aven.swift`, run `install.sh` again: It builds the helper and stops the old one.

## Commit messages

Solo checks them with its `strict` style. `solo.config.js` tells `type-fits-files` where this project keeps its files. To check a message before committing, name the files of the commit:

```bash
echo "fix: raise contrast of muted text" | COMMIT_FILES="palette.json" npx --no solo commit-msg
```

A verb or a name the rules don't know is added in `solo.config.js` (`subject-starts-with-verb` or `names-spelled-by-makers`, `add`) in the commit that first needs it.

### Choosing the type

The shared rules decide. Here, "whoever uses the project" is someone whose terminal or editor has Aven:

- A new app, command, or setting is `feat`. So is a color changed for taste.
- A color changed because it couldn't be read is `fix`.
- The banner, the social preview, and `solo.config.js` are `chore`.
- A command or setting that is gone, or a setup that has to be done again, is breaking.

## Releases

The release commit changes only these files:

- `package.json`, `package-lock.json`, and `vscode/package.json`: `version`
- `CHANGELOG.md`: the notes of the version with its date, and the links at the end

`npx solo release` shows the next version, the tag message, and the notes. Read the notes over before using them: A subject is written for whoever reads the code.

After the push, the owner publishes the release with the package:

```bash
npm run build
gh release create v0.5.0 vscode/aven.vsix --verify-tag --title "v0.5.0" --notes-file notes.md
```

Then the owner uploads the same `vscode/aven.vsix` to the [Marketplace](https://marketplace.visualstudio.com/manage), with **Update** in the menu of the extension. Microsoft checks it for a few minutes before it goes live.
