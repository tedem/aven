// Git hooks and commit message rules. CONTRIBUTING.md explains them.
import { defineConfig } from '@tedem/limon';

export default defineConfig({
  commitMessage: {
    style: 'strict',
    rules: {
      // What each kind of file is in this project. The app is what people see and install.
      // The files a release changes are build files, so its commit is `build: release x.y.z`.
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
  branch: true,

  // Before each push.
  prePush: ['npm run check', 'npm test'],
  protect: { direct: true },
  history: true,
  tags: true,

  agents: true,
});
