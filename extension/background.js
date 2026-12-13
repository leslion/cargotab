import { copyTabs, describeCopyResult } from "./copy-tabs.js";

const submenuId = "cargotab";
const menuItems = new Map([
  ["selected", "Copy Selected Tabs"],
  ["current", "Copy Current Window"],
  ["all", "Copy All Windows"],
]);
let feedbackTimeout;

function createMenu(properties) {
  return new Promise((resolve, reject) => {
    chrome.contextMenus.create(properties, () => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve();
    });
  });
}

async function registerTabMenu() {
  const tabContext = chrome.contextMenus.ContextType.TAB;
  if (!tabContext || !navigator.clipboard?.writeText) return;

  await chrome.contextMenus.removeAll();
  try {
    const contexts = [tabContext];
    await createMenu({ id: submenuId, title: "CargoTab", contexts });
    for (const [id, title] of menuItems) {
      await createMenu({ id, title, parentId: submenuId, contexts });
    }
  } catch {
    await chrome.contextMenus.removeAll();
    throw new Error("Couldn't register the CargoTab tab menu.");
  }
}

function showCopyFeedback(result) {
  const success = result.status === "success";
  const text = success ? String(result.copied) : "!";
  const title = `CargoTab — ${describeCopyResult(result)}`;

  clearTimeout(feedbackTimeout);
  void chrome.action.setBadgeBackgroundColor({ color: success ? "#533bc6" : "#b22547" });
  void chrome.action.setBadgeText({ text });
  void chrome.action.setTitle({ title });

  feedbackTimeout = setTimeout(() => {
    void chrome.action.setBadgeText({ text: "" });
    void chrome.action.setTitle({ title: "CargoTab" });
  }, 5000);
}

async function handleMenuClick({ menuItemId }, tab) {
  if (!menuItems.has(menuItemId)) return;

  const windowId = tab?.windowId;
  const result = menuItemId !== "all" && !Number.isInteger(windowId)
    ? { status: "query-error" }
    : await copyTabs(
      menuItemId,
      (query) => chrome.tabs.query(query),
      (text) => navigator.clipboard.writeText(text),
      windowId,
    );

  showCopyFeedback(result);
}

chrome.runtime.onInstalled.addListener(() => {
  registerTabMenu().catch(() => console.warn("Couldn't register the CargoTab tab menu."));
});
chrome.contextMenus.onClicked.addListener((info, tab) => {
  handleMenuClick(info, tab).catch(() => console.warn("Couldn't complete the CargoTab copy action."));
});
