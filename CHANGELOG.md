# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.5.1] - 2027-01-01

### Fixed

- Visual Studio Code: Highlighted items in the status bar, such as **Restricted Mode**, are aqua, and their text can be read in light mode too.
- Visual Studio Code: Text in the status bar stays readable while the pointer is on it.

## [0.5.0] - 2026-12-25

### Changed

- Apple Terminal: Shortened subjects in `gl` and the prompt after an unfinished line show three periods instead of the single ellipsis character.
- Visual Studio Code: The extension has a new icon, an A made of a light strip folded over a dark one.

### Fixed

- Apple Terminal: `gl` shows the time of each commit in a column of its own, before the subject, so the two no longer run together.

## [0.4.0] - 2026-12-20

### Changed

- A new palette, light and dark: a slate background instead of near black, softer text, and colors of the same strength.
- Apple Terminal: The prompt and the welcome line use the same tones as the editor in Visual Studio Code.
- Apple Terminal: Windows open with 118 columns and 24 rows, a 16:9 shape.
- Visual Studio Code: Variables are coral, constants and numbers orange, and modifiers, such as `final` and `public`, purple.
- Visual Studio Code: The editor, the side bar, the tabs, and the panel share one background.

### Fixed

- Light mode: Black text on yellow labels in the terminal, such as WARN in Laravel, can be read.

## [0.3.0] - 2026-12-20

### Added

- Visual Studio Code: Modifiers, such as `final`, `public`, and `static`, have a color of their own, lavender.

### Fixed

- Dark mode: White text on red, green, and blue labels in the terminal, such as INFO and SUCCESS in Laravel, can be read.

## [0.2.1] - 2026-12-20

### Fixed

- Visual Studio Code: The line between a button and its arrow, such as Disable in the Extensions view, can be seen.
- Visual Studio Code: Buttons in toolbars, search options, the status bar, and dragged files turn aqua, not the gray and blue of the default theme.

## [0.2.0] - 2026-12-20

### Added

- Visual Studio Code: an icon, an A made of lines of code in the colors of the theme.

## [0.1.0] - 2026-12-20

### Added

- Apple Terminal: the Aven Light and Aven Dark profiles, which follow the appearance of macOS at once, in open windows too.
- Apple Terminal: a zsh prompt with the folder, the Git branch, the number of changed files, how long a slow command took, and the exit code of a failed one.
- Apple Terminal: `gs` for a short Git status, `gl` for the latest commits, `p` to go to a project, and `↑` to search earlier commands by what is typed.
- Apple Terminal: messages in English and Turkish, by the language of the shell.
- Apple Terminal: `install.sh`, which keeps a copy of what it changes, and `uninstall.sh`, which goes back to the profile from before.
- Visual Studio Code: the Aven Light and Aven Dark color themes.

[Unreleased]: https://github.com/tedem/aven/compare/v0.5.1...HEAD
[0.5.1]: https://github.com/tedem/aven/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/tedem/aven/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/tedem/aven/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/tedem/aven/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/tedem/aven/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/tedem/aven/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/tedem/aven/releases/tag/v0.1.0
