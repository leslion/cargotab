import { copyTabs, describeCopyResult } from "./copy-tabs.js";

const buttons = document.querySelectorAll("button[data-scope]");
const statusLine = document.querySelector("#status");
let copying = false;

function setStatus(state, message) {
  statusLine.dataset.state = state;
  statusLine.textContent = message;
}

async function handleCopy(event) {
  if (copying) return;
  const scope = event.currentTarget.dataset.scope;

  copying = true;
  for (const button of buttons) button.setAttribute("aria-disabled", "true");
  setStatus("pending", "Copying URLs…");

  try {
    const result = await copyTabs(
      scope,
      (query) => chrome.tabs.query(query),
      (text) => navigator.clipboard.writeText(text),
    );

    setStatus(result.status === "success" ? "success" : "error", describeCopyResult(result));
  } finally {
    copying = false;
    for (const button of buttons) button.removeAttribute("aria-disabled");
  }
}

for (const button of buttons) button.addEventListener("click", handleCopy);
