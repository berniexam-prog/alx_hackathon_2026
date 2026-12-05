// Evidence Vault index unit tests (pure logic, no device). Run: npm run test:evidence
const assert = require("node:assert/strict");
const { test } = require("node:test");
const ev = require("../.test-build/evidenceIndex.js");

const item = (id, capturedAt, extra = {}) => ({
  id,
  fileName: `${id}.png`,
  capturedAt,
  ...extra,
});

test("round-trips a valid index", () => {
  const index = { version: 1, items: [item("abc123-x1", "2026-12-05T10:00:00.000Z")] };
  assert.deepEqual(ev.parseIndex(ev.serializeIndex(index)), index);
});

test("rejects unreadable, unknown-version and malformed indexes", () => {
  assert.throws(() => ev.parseIndex("{not json"));
  assert.throws(() => ev.parseIndex(""));
  assert.throws(() => ev.parseIndex("null"));
  assert.throws(() => ev.parseIndex(JSON.stringify({ version: 2, items: [] })), /version/);
  assert.throws(() => ev.parseIndex(JSON.stringify({ version: 1 })));
  const bad = [
    { id: "abc123-x1", fileName: "photo of me.png", capturedAt: "2026-12-05T10:00:00Z" },
    { id: "abc123-x1", fileName: "other1-x1.png", capturedAt: "2026-12-05T10:00:00Z" },
    { id: "abc123-x1", fileName: "abc123-x1.exe", capturedAt: "2026-12-05T10:00:00Z" },
    { id: "abc123-x1", fileName: "abc123-x1.png", capturedAt: "not a date" },
    { id: "../etc", fileName: "../etc.png", capturedAt: "2026-12-05T10:00:00Z" },
    item("abc123-x1", "2026-12-05T10:00:00Z", { sourceLink: "javascript:alert(1)" }),
  ];
  for (const record of bad) {
    assert.throws(() => ev.parseIndex(JSON.stringify({ version: 1, items: [record] })));
  }
  const dup = item("abc123-x1", "2026-12-05T10:00:00Z");
  assert.throws(() => ev.parseIndex(JSON.stringify({ version: 1, items: [dup, dup] })));
});

test("adds and removes items without mutating the input", () => {
  const a = item("aaaaaa-1", "2026-12-05T10:00:00Z");
  const b = item("bbbbbb-2", "2026-12-05T11:00:00Z", { sourceLink: "https://tiktok.com/@x/video/1" });
  const one = ev.addItem(ev.EMPTY_INDEX, a);
  const two = ev.addItem(one, b);
  assert.equal(ev.EMPTY_INDEX.items.length, 0);
  assert.equal(one.items.length, 1);
  assert.deepEqual(two.items.map((i) => i.id), ["aaaaaa-1", "bbbbbb-2"]);
  assert.throws(() => ev.addItem(two, a), /Duplicate/);
  assert.throws(() => ev.addItem(two, { ...a, id: "cccccc-3" })); // fileName must match id
  assert.deepEqual(ev.removeItem(two, "aaaaaa-1").items, [b]);
  assert.deepEqual(ev.removeItem(two, "missing-1").items, two.items);
});

test("sorts newest first", () => {
  const items = [
    item("aaaaaa-1", "2026-12-01T10:00:00Z"),
    item("cccccc-3", "2026-12-05T10:00:00Z"),
    item("bbbbbb-2", "2026-12-03T10:00:00Z"),
  ];
  assert.deepEqual(ev.sortNewestFirst(items).map((i) => i.id), ["cccccc-3", "bbbbbb-2", "aaaaaa-1"]);
});

test("generates opaque, unique ids that make valid file names", () => {
  const ids = new Set();
  for (let i = 0; i < 2000; i += 1) {
    const id = ev.newEvidenceId();
    assert.match(id, /^[a-z0-9-]{6,40}$/);
    ids.add(id);
    assert.doesNotThrow(() => ev.addItem(ev.EMPTY_INDEX, item(id, "2026-12-05T10:00:00Z")));
  }
  assert.equal(ids.size, 2000);
  assert.match(ev.newEvidenceId(0, () => 0), /^0-0{12}$/);
});

test("picks a safe extension", () => {
  assert.equal(ev.evidenceExtension("file:///c/x.PNG"), "png");
  assert.equal(ev.evidenceExtension("file:///c/x", "image/jpeg"), "jpg");
  assert.equal(ev.evidenceExtension("file:///c/x.heif"), "heic");
  assert.equal(ev.evidenceExtension("file:///c/x.png?v=1"), "png");
  assert.equal(ev.evidenceExtension("file:///c/x.exe", "application/x-msdownload"), "jpg");
  assert.equal(ev.evidenceExtension("file:///c/noext"), "jpg");
});

test("normalizes optional links", () => {
  const ok = (input, expected) => assert.deepEqual(ev.normalizeLink(input), { ok: true, link: expected }, input);
  const bad = (input) => assert.deepEqual(ev.normalizeLink(input), { ok: false }, input);

  assert.deepEqual(ev.normalizeLink(""), { ok: true });
  assert.deepEqual(ev.normalizeLink("   "), { ok: true });
  ok("https://www.tiktok.com/@user/video/123", "https://www.tiktok.com/@user/video/123");
  ok("  http://example.com/a?b=c#d  ", "http://example.com/a?b=c#d");
  ok("tiktok.com/@user/video/123", "https://tiktok.com/@user/video/123");
  ok("vm.tiktok.com/ZMabc/", "https://vm.tiktok.com/ZMabc/");
  ok("example.com:8443/path", "https://example.com:8443/path");
  ok("HTTPS://Example.COM", "HTTPS://Example.COM");

  bad("hello");
  bad("not a link");
  bad("javascript:alert(1)");
  bad("mailto:someone@example.com");
  bad("tel:123");
  bad("ftp://example.com");
  bad("https://");
  bad("https://localhost/x");
  bad("https://user:pass@example.com");
  bad("https://exa mple.com");
  bad(`https://example.com/${"a".repeat(2100)}`);
});
