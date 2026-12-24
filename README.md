# Aven

![Aven: a quiet aqua theme, light and dark, for Apple Terminal and VS Code. Two terminal windows, one light and one dark, show an aqua prompt, a short Git status, and a mistyped command in red.](.github/assets/banner.png)

A quiet aqua theme with light and dark modes. Every app gets its colors from one file, [`palette.json`](palette.json).

| App | Folder | What you get |
| --- | --- | --- |
| Apple Terminal (the Terminal app in macOS) | [`apple-terminal/`](apple-terminal) | Colors, zsh prompt, shortcuts, and instant switching between light and dark |
| Visual Studio Code | [`vscode/`](vscode) | Aven Light and Aven Dark color themes |

Windows Terminal is a different app and isn't supported yet.

## Apple Terminal

You need [Homebrew](https://brew.sh), the [JetBrains Mono](https://www.jetbrains.com/lp/mono/) font, and zsh, the default shell in macOS. With the Command Line Tools (`xcode-select --install`), the colors follow macOS at once; without them, they change at the next prompt.

```bash
git clone https://github.com/tedem/aven.git
cd aven
./apple-terminal/install.sh
```

The script:

- installs `zsh-autosuggestions` and `zsh-syntax-highlighting` with Homebrew
- adds one line to `~/.zshrc`, after saving a copy in `backup/`
- imports the Aven Light and Aven Dark profiles and makes Aven the default

Open a new window to see it. Keep the folder in its place: `~/.zshrc` loads Aven from there. Before moving it, run `uninstall.sh`, then `install.sh` in the new place.

| Type | What happens |
| --- | --- |
| `gs` | Short Git status |
| `gl`, `gl 5` | Latest commits, one line each; 20 by default |
| `p name` | Goes to a project in `~/Code`; part of the name is enough, and Tab completes it |
| text, then `↑` | Earlier commands that start with that text |

To keep projects somewhere else, set the folder in `~/.zshrc` above the Aven line:

```bash
export AVEN_PROJECTS="$HOME/Projects"
```

Messages are in Turkish when the shell's language is Turkish and in English otherwise. `gs` is also the name of the Ghostscript command; run `command gs` for that one.

To go back to your previous profile and prompt:

```bash
./apple-terminal/uninstall.sh
```

## Visual Studio Code

1. Open the Extensions view (`Cmd+Shift+X`, or `Ctrl+Shift+X` on Windows and Linux), search for `tedem.aven`, and choose **Install**. It's also [in the Marketplace](https://marketplace.visualstudio.com/items?itemName=tedem.aven).
2. Run **Preferences: Color Theme** from the Command Palette and choose **Aven Light** or **Aven Dark**.

Or install it from a terminal:

```bash
code --install-extension tedem.aven
```

To switch between light and dark with the system, add this to your settings:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredLightColorTheme": "Aven Light",
"workbench.preferredDarkColorTheme": "Aven Dark"
```

To install without the Marketplace, download `aven.vsix` from the [latest release](https://github.com/tedem/aven/releases/latest) and run `code --install-extension aven.vsix` in the folder it's in.

## Change a color

Edit `palette.json`, then run `node build.mjs` with [Node.js](https://nodejs.org). It writes the VS Code themes and package and, on a Mac, the Terminal profiles. Don't edit those files by hand.

Terminal keeps its own copy of a profile. To load the new colors, delete the Aven profiles in **Terminal > Settings > Profiles** and run `install.sh` again.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains the setup, the files, the commit messages, and the releases. [CHANGELOG.md](CHANGELOG.md) lists what changed in each version.

## License

[MIT](LICENSE)
