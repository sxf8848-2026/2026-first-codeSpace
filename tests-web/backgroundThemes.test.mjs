import assert from "node:assert/strict";
import test from "node:test";
import { BACKGROUND_THEME_VALUES, normalizeBackgroundTheme } from "../src/services/backgroundThemes.ts";

test("provides the agreed six background presets", () => {
  assert.deepEqual(BACKGROUND_THEME_VALUES, ["default", "mint", "sky", "apricot", "lavender", "midnight"]);
});

test("normalizes legacy and invalid background preferences to the default preset", () => {
  assert.equal(normalizeBackgroundTheme(undefined), "default");
  assert.equal(normalizeBackgroundTheme("sky"), "sky");
  assert.equal(normalizeBackgroundTheme("unknown"), "default");
});
