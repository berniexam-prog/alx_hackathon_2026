const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildReportDraft } = require("../.test-build/reportHelper.js");

test("builds the approved D22 draft from the entered link and reason", () => {
  assert.equal(
    buildReportDraft("https://www.tiktok.com/@demo/video/1", "impersonation"),
    "Hello, I’m reporting this content for review: https://www.tiktok.com/@demo/video/1. It involves impersonation. Please review it under TikTok’s policies. Thank you.",
  );
});

test("keeps the approved placeholders when fields are blank", () => {
  assert.equal(
    buildReportDraft("", ""),
    "Hello, I’m reporting this content for review: [content link]. It involves [brief reason]. Please review it under TikTok’s policies. Thank you.",
  );
});
