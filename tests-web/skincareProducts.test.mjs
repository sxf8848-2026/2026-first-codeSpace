import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SKINCARE_CATEGORIES,
  getVisibleSkincareProducts,
  moveSkincareCategory,
  normalizeSkincareCategories,
  normalizeSkincareProducts,
} from "../src/services/skincareProducts.ts";

const records = [
  { id: "skin-1", name: "氨基酸洁面", brand: "品牌甲", category: "cleanser", description: "晚间使用", created_at: "2026-10-25T08:00:00.000Z", updated_at: "2026-10-25T08:00:00.000Z" },
  { id: "skin-2", name: "修护精华", brand: "品牌乙", category: "serum", description: "舒缓修护", created_at: "2026-10-27T08:00:00.000Z", updated_at: "2026-10-27T08:00:00.000Z" },
  { id: "skin-3", name: "防晒霜", brand: "品牌甲", category: "sunscreen", description: "日常通勤", created_at: "2026-10-26T08:00:00.000Z", updated_at: "2026-10-26T08:00:00.000Z" },
];

test("migrates legacy categories to managed Chinese labels and clears unavailable categories", () => {
  const normalized = normalizeSkincareProducts([{ ...records[0], category: "serum", updated_at: undefined }, { ...records[1], category: "unknown" }]);
  assert.equal(normalized[0].category, "精华");
  assert.equal(normalized[1].category, "");
  assert.equal(normalized[0].updated_at, records[0].created_at);
  assert.deepEqual(normalizeSkincareProducts(undefined), []);
});

test("keeps a managed custom category and preserves an intentionally empty category list", () => {
  assert.deepEqual(normalizeSkincareCategories(undefined), DEFAULT_SKINCARE_CATEGORIES);
  assert.deepEqual(normalizeSkincareCategories(["  卸妆  ", "卸妆", "眼霜"]), ["卸妆", "眼霜"]);
  assert.equal(normalizeSkincareProducts([{ ...records[0], category: "卸妆" }], () => "id", () => records[0].created_at, ["卸妆"])[0].category, "卸妆");
  assert.deepEqual(normalizeSkincareCategories([]), []);
});

test("moves managed skincare categories without changing boundary order", () => {
  assert.deepEqual(moveSkincareCategory(["洁面", "精华", "其他"], 1, -1), ["精华", "洁面", "其他"]);
  const categories = ["洁面", "精华"];
  assert.equal(moveSkincareCategory(categories, 0, -1), categories);
});

test("sorts skincare products by creation time descending", () => {
  assert.deepEqual(getVisibleSkincareProducts(records).map((record) => record.id), ["skin-2", "skin-3", "skin-1"]);
});

test("searches name brand and description", () => {
  assert.deepEqual(getVisibleSkincareProducts(records, "修护").map((record) => record.id), ["skin-2"]);
  assert.deepEqual(getVisibleSkincareProducts(records, "品牌甲").map((record) => record.id), ["skin-3", "skin-1"]);
  assert.deepEqual(getVisibleSkincareProducts(records, "晚间").map((record) => record.id), ["skin-1"]);
});

test("combines category and keyword filters", () => {
  assert.deepEqual(getVisibleSkincareProducts(records, "品牌甲", "sunscreen").map((record) => record.id), ["skin-3"]);
  assert.deepEqual(getVisibleSkincareProducts(records, "品牌乙", "sunscreen"), []);
});
