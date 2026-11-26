import assert from "node:assert/strict";
import test from "node:test";
import { BACKGROUND_THEME_OPTIONS, BACKGROUND_THEME_VALUES, normalizeBackgroundTheme } from "../src/services/backgroundThemes.ts";

test("provides the agreed six background presets", () => {
  assert.deepEqual(BACKGROUND_THEME_VALUES, ["default", "mint", "sky", "apricot", "lavender", "midnight"]);
});

test("keeps the global picker options aligned with the persisted background values", () => {
  assert.deepEqual(BACKGROUND_THEME_OPTIONS.map((background) => background.value), BACKGROUND_THEME_VALUES);
});

test("normalizes legacy and invalid background preferences to the default preset", () => {
  assert.equal(normalizeBackgroundTheme(undefined), "default");
  assert.equal(normalizeBackgroundTheme("sky"), "sky");
  assert.equal(normalizeBackgroundTheme("unknown"), "default");
});
