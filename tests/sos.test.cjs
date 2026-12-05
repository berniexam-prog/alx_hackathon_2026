const assert = require("node:assert/strict");
const { test } = require("node:test");
const sos = require("../.test-build/sos.js");

test("builds the exact D35 SOS messages", () => {
  assert.equal(
    sos.buildSosMessage({ latitude: 9.0301234, longitude: 38.7401234 }),
    "I need help. My current location: https://www.google.com/maps/search/?api=1&query=9.030123,38.740123",
  );
  assert.equal(sos.buildSosMessage(null), "I need help. Please contact me.");
  assert.equal(sos.ALL_CLEAR_MESSAGE, "I'm safe now. Thank you.");
});

test("keeps the exact D15 notice and police number", () => {
  assert.equal(sos.LOCATION_FAILURE_NOTICE, "We couldn’t add your location. You can continue without it.");
  assert.equal(sos.CONTINUE_WITHOUT_LOCATION, "Continue without location");
  assert.equal(sos.policeDialUrl(), "tel:991");
});

test("rejects stale or future location fixes", () => {
  const now = 1_000_000;
  assert.equal(sos.isFreshFix(now - 5_000, now), true);
  assert.equal(sos.isFreshFix(now - 61_000, now), false);
  assert.equal(sos.isFreshFix(now + 120_000, now), false);
  assert.equal(sos.isFreshFix(Number.NaN, now), false);
});

test("normalizes phone numbers", () => {
  assert.equal(sos.normalizePhone(" 091 123 4567 "), "0911234567");
  assert.equal(sos.normalizePhone("+251 (91) 123-4567"), "+251911234567");
  assert.equal(sos.normalizePhone("12"), null);
  assert.equal(sos.normalizePhone("call me"), null);
});

test("builds WhatsApp links with international digits", () => {
  assert.equal(sos.internationalDigits("0911234567"), "251911234567");
  assert.equal(sos.internationalDigits("+251911234567"), "251911234567");
  assert.equal(sos.internationalDigits("00251911234567"), "251911234567");
  assert.equal(sos.internationalDigits("911234567"), null);
  assert.equal(
    sos.whatsappUrl("0911234567", "I need help. Please contact me."),
    "https://wa.me/251911234567?text=I%20need%20help.%20Please%20contact%20me.",
  );
  assert.equal(sos.whatsappUrl("911234567", "x"), null);
});

test("validates contacts: name, number, duplicates and the limit of 5", () => {
  const existing = [1, 2, 3, 4, 5].map((n) => ({ id: `c${n}`, name: `Demo ${n}`, phone: `091000000${n}` }));
  assert.deepEqual(sos.validateContact("", "0911234567", [], "a"), { ok: false, error: "Enter a name." });
  assert.deepEqual(sos.validateContact("Demo", "abc", [], "a"), { ok: false, error: "Enter a valid phone number." });
  assert.deepEqual(sos.validateContact("Demo", "0911234567", existing, "new"), {
    ok: false,
    error: "You can save up to 5 contacts.",
  });
  assert.deepEqual(sos.validateContact("Demo 1 edited", "0910000001", existing, "c1"), {
    ok: true,
    contact: { id: "c1", name: "Demo 1 edited", phone: "0910000001" },
  });
  assert.deepEqual(sos.validateContact("Other", "0910000002", existing.slice(0, 2), "new"), {
    ok: false,
    error: "This number is already saved.",
  });
});

test("round-trips the contacts file and refuses unexpected content", () => {
  const contacts = [{ id: "c1", name: "Demo", phone: "0911234567" }];
  assert.deepEqual(sos.parseContactsFile(sos.serializeContacts(contacts)), contacts);
  assert.throws(() => sos.parseContactsFile("not json"), sos.ContactsFileError);
  assert.throws(() => sos.parseContactsFile('{"version":2,"contacts":[]}'), sos.ContactsFileError);
  assert.throws(() => sos.parseContactsFile('{"version":1,"contacts":[{"id":"x"}]}'), sos.ContactsFileError);
});
