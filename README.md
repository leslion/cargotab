# <img src="extension/icons/cargotab-128.png" width="40" height="40" alt=""> CargoTab

*Carry your tabs anywhere.*

Copy URLs from selected tabs, one window, or all windows in Google Chrome and Microsoft Edge. CargoTab puts one URL per line on your clipboard, preserving tab order and duplicate links.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/popup-dark.png">
  <img src="docs/assets/popup-light.png" alt="CargoTab copying three tabs, with the resulting list of URLs" width="700">
</picture>

## Install locally

1. [Download the source ZIP](https://github.com/leslion/cargotab/archive/refs/heads/main.zip) and extract it, or clone this repository.
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the [`extension` folder](extension/).

## How to use

**Ctrl-click** individual tabs (**⌘-click** on Mac) or **Shift-click** a range. Open CargoTab from the browser toolbar, choose **Copy Selected Tabs**, then paste the links wherever you need them.

To skip selecting tabs, choose **Copy Current Window** or **Copy All Windows**. On supported browsers, you can also right-click a selected tab and open **CargoTab** for the same three actions.

## Privacy

CargoTab uses the `tabs` permission to read open tab URLs only when you choose a copy action. It skips inaccessible URLs and never stores or sends your browsing data. Review links before sharing them, since full URLs can contain private information.

[Privacy policy](PRIVACY.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)
