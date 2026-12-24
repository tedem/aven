// Git hooks and commit message rules, all run by Solo: https://github.com/tedem/solo#configure.
// CONTRIBUTING.md explains them.
import { defineConfig } from '@tedem/solo';

export default defineConfig({
  commitMessage: {
    style: 'strict',
    rules: {
      // What each kind of file is in this project. The app is what people see and install.
      'type-fits-files': [
        2,
        'always',
        {
          app: ['palette.json', 'build.mjs', 'apple-terminal/**', 'vscode/themes/**', 'vscode/package.json', 'vscode/icon.png'],
          tests: ['test/**'],
          build: ['package.json', 'package-lock.json', 'vscode/package.json', 'CHANGELOG.md', '.gitattributes'],
          docs: ['**/*.md'],
          ci: ['.github/workflows/**'],
          server: false,
        },
      ],
      'names-spelled-by-makers': [
        2,
        'always',
        {
          add: ['Aven', 'Apple Terminal', 'Windows Terminal', 'macOS', 'Homebrew', 'JetBrains Mono', 'Ghostty'],
          remove: ['Laravel', 'PHPStan', 'Wayfinder'],
        },
      ],
    },
  },

  // Before each commit.
  secrets: true,
  conflicts: true,
  whitespace: true,
  fileSize: '1 MB',
  lockfile: true,
  author: true,
  branch: { words: 5 },
  // One writing style in the lines a commit adds to Markdown and text files.
  text: { style: 'strict' },

  // Before each push.
  prePush: ['npm run check', 'npm test'],
  // Straight to main is fine; its history stays.
  protect: { direct: true },
  history: true,
  tags: { name: true, keep: true, commit: true, verify: true },
  release: { verbs: true },

  // Written on this computer only. With `limits`, agents leave pushing to a person.
  agents: { limits: true },
});
