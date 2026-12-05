const assert = require("node:assert/strict");
const { test } = require("node:test");
const g = require("../.test-build/goingOut.js");

const at = (h, m) => new Date(2026, 11, 5, h, m);

test("builds the exact D35 Going out message", () => {
  assert.equal(
    g.buildGoingOutMessage(" Taxi home from Bole ", { latitude: 9.0, longitude: 38.75 }, at(22, 0)),
    "I'm heading to Taxi home from Bole. My location: https://www.google.com/maps/search/?api=1&query=9.000000,38.750000. I'll check in by 22:00.",
  );
  assert.equal(
    g.buildGoingOutMessage("Taxi home", null, at(9, 5)),
    "I'm heading to Taxi home. My location isn't available. I'll check in by 09:05.",
  );
});

test("uses the D39 reminder wording", () => {
  assert.deepEqual(g.reminderContent("neutral", at(22, 0)), { title: "Reminder", body: "Tap to check in." });
  assert.deepEqual(g.reminderContent("direct", at(22, 0)), {
    title: "Are you safe?",
    body: "You planned to check in by 22:00.",
  });
});

test("reminds at check-in time and every 10 minutes after", () => {
  const times = g.reminderTimes(at(22, 0)).map((d) => g.formatCheckInTime(d));
  assert.deepEqual(times, ["22:00", "22:10", "22:20", "22:30"]);
});

test("labels check-in choices", () => {
  assert.deepEqual(g.CHECK_IN_CHOICES_MIN.map(g.checkInChoiceLabel), ["30 min", "1 hour", "2 hours", "3 hours"]);
});

test("validates the destination note", () => {
  assert.equal(g.validateNote("  "), "Write where you are going.");
  assert.equal(g.validateNote("x".repeat(81)), "Keep it under 80 characters.");
  assert.equal(g.validateNote("Home"), null);
});

test("round-trips the trip file and refuses unexpected content", () => {
  const trip = { checkInAt: 123, contactIds: ["c1"], notificationIds: ["n1", "n2"] };
  assert.deepEqual(g.parseTrip(g.serializeTrip(trip)), trip);
  assert.throws(() => g.parseTrip("{"), g.GoingOutFileError);
  assert.throws(() => g.parseTrip('{"version":1,"checkInAt":"x","contactIds":[],"notificationIds":[]}'), g.GoingOutFileError);
});

test("reminder wording setting defaults to neutral", () => {
  assert.equal(g.parseWording(g.serializeWording("direct")), "direct");
  assert.equal(g.parseWording(g.serializeWording("neutral")), "neutral");
  assert.equal(g.parseWording("garbage"), "neutral");
});
