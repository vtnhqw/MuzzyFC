const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
function boot(type) {
  const listeners = {},
    frames = [],
    scrolls = [];
  const history = { scrollRestoration: "auto" };
  vm.runInNewContext(fs.readFileSync("src/scroll.js", "utf8"), {
    performance: { getEntriesByType: () => [{ type }] },
    history,
    window: {
      addEventListener: (name, fn) => {
        listeners[name] = fn;
      },
      scrollTo: (x) => scrolls.push(x),
    },
    requestAnimationFrame: (fn) => frames.push(fn),
  });
  return { listeners, frames, scrolls, history };
}
test("refresh starts at the top after browser load without changing the route", () => {
  const state = boot("reload");
  assert.equal(state.history.scrollRestoration, "manual");
  state.listeners.pageshow({ persisted: false });
  assert.equal(state.scrolls.length, 0);
  state.frames.shift()();
  assert.equal(state.scrolls[0].top, 0);
  assert.equal(state.scrolls[0].behavior, "instant");
  assert.equal(state.history.scrollRestoration, "auto");
});
test("ordinary navigation and back/forward retain browser restoration", () => {
  for (const type of ["navigate", "back_forward"]) {
    const state = boot(type);
    assert.equal(state.history.scrollRestoration, "auto");
    assert.equal(state.listeners.pageshow, undefined);
  }
});
