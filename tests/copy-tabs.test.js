import assert from "node:assert/strict";
import { test } from "node:test";
import { collectUrls, copyTabs, describeCopyResult } from "../extension/copy-tabs.js";

test("preserves complete URLs including internal pages, file paths and fragments", async () => {
  const urls = [
    "chrome://settings/",
    "edge://favorites/",
    "file:///example/path%20with%20spaces.txt",
    "https://example.com/demo?token=test-only&view=list#part-2",
  ];
  const writes = [];
  await copyTabs(
    "current",
    async () => urls.map((url, index) => ({ windowId: 1, index, url })),
    async (text) => writes.push(text),
  );
  assert.deepEqual(writes, [urls.join("\n")]);
});

test("reports copied and skipped tab counts without including any URLs", () => {
  assert.equal(describeCopyResult({ status: "success", copied: 1, skipped: 0 }), "Copied 1 tab.");
  assert.equal(
    describeCopyResult({ status: "success", copied: 2, skipped: 1 }),
    "Copied 2 tabs. Skipped 1 tab without URLs.",
  );
});

test("distinguishes empty results from browser and clipboard errors", () => {
  assert.equal(describeCopyResult({ status: "empty" }), "No accessible URLs in these tabs.");
  assert.equal(describeCopyResult({ status: "query-error" }), "Couldn't read the tabs. Try again.");
  assert.equal(describeCopyResult({ status: "clipboard-error" }), "Couldn't copy to the clipboard. Try again.");
});

test("sorts by tab index within each window and preserves window order and duplicates", () => {
  const tabs = Object.freeze([
    { windowId: 12, index: 4, url: "https://example.com/keep?q=a%20b#top" },
    { windowId: 4, index: 2, url: "https://example.org/second" },
    { windowId: 12, index: 2, url: "https://example.com/keep?q=a%20b#top" },
    { windowId: 4, index: 0, url: "about:blank" },
    { windowId: 12, index: 0, url: "https://example.com/first" },
  ]);

  assert.deepEqual(collectUrls(tabs), {
    urls: [
      "https://example.com/first",
      "https://example.com/keep?q=a%20b#top",
      "https://example.com/keep?q=a%20b#top",
      "about:blank",
      "https://example.org/second",
    ],
    skipped: 0,
  });
});

test("skips missing and empty committed URLs without changing window order", () => {
  const tabs = [
    { windowId: 2, index: 0, pendingUrl: "https://example.com/pending" },
    { windowId: 1, index: 0, url: "https://example.org/" },
    { windowId: 2, index: 1, url: "https://example.com/" },
    { windowId: 2, index: 2, url: "" },
    { windowId: 2, index: 3, url: "  " },
  ];

  assert.deepEqual(collectUrls(tabs), {
    urls: ["https://example.com/", "https://example.org/"],
    skipped: 3,
  });
});

for (const [scope, expectedQuery] of [
  ["selected", { currentWindow: true, highlighted: true }],
  ["current", { currentWindow: true }],
  ["all", {}],
]) {
  test(`copies the ${scope} scope once as newline-delimited text`, async () => {
    const queries = [];
    const writes = [];
    const result = await copyTabs(
      scope,
      async (query) => {
        queries.push(query);
        return [
          { windowId: 1, index: 1, url: "https://example.com/two" },
          { windowId: 1, index: 0, url: "https://example.com/one" },
          { windowId: 1, index: 2, url: "https://example.com/two" },
          { windowId: 1, index: 3 },
        ];
      },
      async (text) => writes.push(text),
    );

    assert.deepEqual(queries, [expectedQuery]);
    assert.deepEqual(writes, [
      "https://example.com/one\nhttps://example.com/two\nhttps://example.com/two",
    ]);
    assert.deepEqual(result, { status: "success", copied: 3, skipped: 1 });
  });
}

test("copies every highlighted tab in the clicked tab's window", async () => {
  const writes = [];
  const result = await copyTabs(
    "selected",
    async (query) => {
      assert.deepEqual(query, { windowId: 14, highlighted: true });
      return [
        { windowId: 14, index: 3, url: "https://example.com/last" },
        { windowId: 14, index: 0, url: "https://example.com/first" },
        { windowId: 14, index: 2, url: "https://example.com/first" },
      ];
    },
    async (text) => writes.push(text),
    14,
  );

  assert.deepEqual(writes, [
    "https://example.com/first\nhttps://example.com/first\nhttps://example.com/last",
  ]);
  assert.deepEqual(result, { status: "success", copied: 3, skipped: 0 });
});

for (const [scope, expectedQuery] of [["current", { windowId: 14 }], ["all", {}]]) {
  test(`uses the correct ${scope} scope when invoked from a tab menu`, async () => {
    const result = await copyTabs(
      scope,
      async (query) => {
        assert.deepEqual(query, expectedQuery);
        return [];
      },
      () => assert.fail("An empty query result must leave the clipboard alone"),
      14,
    );
    assert.deepEqual(result, { status: "empty" });
  });
}

test("leaves the clipboard alone when every URL is unavailable", async () => {
  let writes = 0;
  for (const tabs of [[], [{ windowId: 1, index: 0, url: "" }]]) {
    const result = await copyTabs("all", async () => tabs, async () => writes++);
    assert.deepEqual(result, { status: "empty" });
  }
  assert.equal(writes, 0);
});

test("reports a query failure without writing to the clipboard", async () => {
  let writes = 0;
  const result = await copyTabs(
    "current",
    async () => {
      throw new Error("Browser query failed");
    },
    async () => writes++,
  );
  assert.equal(writes, 0);
  assert.deepEqual(result, { status: "query-error" });
});

test("reports a rejected clipboard write without claiming success", async () => {
  const result = await copyTabs(
    "selected",
    async () => [{ windowId: 1, index: 0, url: "https://example.com/" }],
    async () => {
      throw new Error("Clipboard write rejected");
    },
  );
  assert.deepEqual(result, { status: "clipboard-error" });
});

test("rejects unknown scopes before querying the browser", async () => {
  let queries = 0;
  await assert.rejects(copyTabs("unknown", async () => queries++), RangeError);
  assert.equal(queries, 0);
});
