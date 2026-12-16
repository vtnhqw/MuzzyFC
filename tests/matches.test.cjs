const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const context = vm.createContext({
  document: { addEventListener() {} },
  URL,
  console,
});
vm.runInContext(fs.readFileSync("src/app.js", "utf8"), context);
const fixture = (overrides = {}) => ({
  id: "md-1",
  matchday: 1,
  opponent: "Test United",
  date: "2025-01-10",
  type: "Friendly",
  status: "played",
  verified: true,
  instagramUrl: "https://www.instagram.com/p/Example1/",
  ...overrides,
});

test("archive excludes unverified, announced-only, and unsourced matches", () => {
  assert.equal(
    typeof context.prepareMatches,
    "function",
    "archive validation is available",
  );
  const result = context.prepareMatches([
    fixture(),
    fixture({ id: "draft", verified: false }),
    fixture({ id: "upcoming", status: "upcoming" }),
    fixture({ id: "bad-source", instagramUrl: "https://example.com/p/a" }),
    fixture({ id: "bad-date", date: "unknown" }),
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "md-1");
});
test("archive sorts by match date, newest first, and handles invalid payloads", () => {
  assert.equal(
    typeof context.prepareMatches,
    "function",
    "archive validation is available",
  );
  const result = context.prepareMatches([
    fixture(),
    fixture({ id: "md-2", date: "2025-02-01" }),
  ]);
  assert.equal(result[0].id, "md-2");
  assert.equal(context.prepareMatches(null).length, 0);
});
test("search finds MD number and opponent while combining competition filter", () => {
  assert.equal(
    typeof context.filterMatches,
    "function",
    "match search is available",
  );
  const matches = [
    fixture(),
    fixture({ id: "md-12", matchday: 12, opponent: "City FC", type: "Cup" }),
  ];
  assert.equal(context.filterMatches(matches, "md 12", "all")[0].id, "md-12");
  assert.equal(context.filterMatches(matches, "CITY", "cup").length, 1);
  assert.equal(context.filterMatches(matches, "CITY", "friendly").length, 0);
});
test("malformed fields and invalid calendar dates cannot break archive rendering", () => {
  const result = context.prepareMatches([
    fixture({ type: { name: "Cup" } }),
    fixture({ matchday: {} }),
    fixture({ date: "2025-02-30" }),
    fixture(),
  ]);
  assert.equal(result.length, 1);
});

test("every route uses the concise Muzzy FC browser title", () => {
  assert.equal(typeof context.getPageTitle, "function");
  assert.equal(context.getPageTitle("home"), "Muzzy FC");
  assert.equal(context.getPageTitle("collections"), "Muzzy FC");
  assert.equal(context.getPageTitle("about"), "Muzzy FC");
});

test("internal route links resolve even when the current hash is unchanged", () => {
  assert.equal(typeof context.getInternalRoute, "function");
  assert.equal(context.getInternalRoute("#home"), "home");
  assert.equal(context.getInternalRoute("#collections"), "collections");
  assert.equal(
    context.getInternalRoute("https://www.instagram.com/muzzyfc/"),
    null,
  );
});

test("homepage shows the team and club links without merch promotion", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const css = fs.readFileSync("src/club.css", "utf8");
  assert.match(html, /class="club-hero"/);
  assert.doesNotMatch(css + html, /club-flag[.]jpg/);
  const links = html.match(/<nav class="container club-links"[\s\S]*?<\/nav>/)[0];
  const home = html.match(/<section id="home"[\s\S]*?<\/section>/)[0];
  assert.match(home, /muzzy-team[.]webp/);
  assert.doesNotMatch(home, /#merch|assets\/merch/);
  for (const route of ["collections", "about"]) {
    assert.ok(links.includes('href="#' + route + '"'));
  }
});

test("Merch is a navigable route alongside existing club pages", () => {
  assert.equal(context.getInternalRoute("#merch"), "merch");
  assert.equal(context.getInternalRoute("#about"), "about");
  assert.equal(context.getInternalRoute("#unknown"), null);
  assert.equal(context.getPageTitle("merch"), "Muzzy FC");
});
