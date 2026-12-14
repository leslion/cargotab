# Contributing to CargoTab

Use [GitHub Issues](https://github.com/leslion/cargotab/issues) for bugs and feature ideas. Include your browser and version, steps to reproduce, and the expected and actual results. Use sample URLs and remove private information from screenshots.

## Install from source

1. [Download the source ZIP](https://github.com/leslion/cargotab/archive/refs/heads/main.zip) and extract it, or clone this repository.
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the [`extension` folder](extension/).

## Local development

To contribute changes, fork the repository, clone your fork and create a branch. [Load your local copy](#install-from-source) directly. No build or dependency installation is needed. After editing the source, reload CargoTab on the browser's extensions page and reopen the popup.

- [`popup.html`](extension/popup.html), [`popup.css`](extension/popup.css) and [`popup.js`](extension/popup.js) define the toolbar popup.
- [`background.js`](extension/background.js) registers the tab menu and displays feedback on the toolbar. The menu requires browser support for tab context menus and [service worker clipboard writes](https://developer.chrome.com/docs/extensions/reference/api/offscreen#reasons).
- [`copy-tabs.js`](extension/copy-tabs.js) handles both entry points. Keep tab URL processing local and permissions limited to the copy actions.

## Testing

Run `npm test` from the project root with Node.js 22 or later. The tests cover tab selection, ordering, duplicate links, inaccessible URLs, feedback and failures.

For user-facing changes, try the popup in Chrome and Edge with light and dark themes. In a clean profile, open tabs A, B and A in one window and C in another. Select both A tabs. Paste each result into a plain-text editor.

| Action | Expected output |
| --- | --- |
| Copy Selected Tabs | Two copies of A |
| Copy Current Window | A, B, A in that order |
| Copy All Windows | All four URLs, grouped by window |

Check the reported counts. Repeat from the tab menu of a highlighted tab on browsers that support it. Verify keyboard navigation and visible focus in the popup.

## Building a ZIP

Use Python 3 to run `python scripts/package.py`. The script reads the version from [the manifest](extension/manifest.json) and creates `dist/cargotab-<version>.zip`. Identical sources produce identical ZIPs. The [icon master](docs/assets/cargotab-sky.png), documentation and store artwork stay outside the package.

## Pull requests

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), such as `fix: preserve tab order`. Describe the change and how you tested it. Include a screenshot for visual changes.
