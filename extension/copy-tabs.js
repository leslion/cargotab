const queries = new Map([
  ["selected", { currentWindow: true, highlighted: true }],
  ["current", { currentWindow: true }],
  ["all", {}],
]);

const errorMessages = {
  empty: "No accessible URLs in these tabs.",
  "query-error": "Couldn't read the tabs. Try again.",
  "clipboard-error": "Couldn't copy to the clipboard. Try again.",
};

function tabCount(count) {
  return `${count} ${count === 1 ? "tab" : "tabs"}`;
}

export function describeCopyResult({ status, copied, skipped }) {
  if (status !== "success") return errorMessages[status];

  const detail = skipped ? ` Skipped ${tabCount(skipped)} without URLs.` : "";
  return `Copied ${tabCount(copied)}.${detail}`;
}

export function collectUrls(tabs) {
  const windows = new Map();
  let skipped = 0;

  for (const tab of tabs) {
    if (!windows.has(tab.windowId)) {
      windows.set(tab.windowId, []);
    }

    if (typeof tab.url !== "string" || tab.url.trim() === "") {
      skipped++;
      continue;
    }

    windows.get(tab.windowId).push(tab);
  }

  const urls = [];
  for (const windowTabs of windows.values()) {
    windowTabs.sort((first, second) => first.index - second.index);
    for (const tab of windowTabs) {
      urls.push(tab.url);
    }
  }

  return { urls, skipped };
}

export async function copyTabs(scope, queryTabs, writeText, windowId) {
  const query = queries.get(scope);
  if (!query) {
    throw new RangeError("Unknown tab scope");
  }

  const scopedQuery = { ...query };
  if (scopedQuery.currentWindow && windowId !== undefined) {
    delete scopedQuery.currentWindow;
    scopedQuery.windowId = windowId;
  }

  let tabs;
  try {
    tabs = await queryTabs(scopedQuery);
  } catch {
    return { status: "query-error" };
  }

  const { urls, skipped } = collectUrls(tabs);
  if (urls.length === 0) {
    return { status: "empty" };
  }

  try {
    await writeText(urls.join("\n"));
  } catch {
    return { status: "clipboard-error" };
  }

  return { status: "success", copied: urls.length, skipped };
}
