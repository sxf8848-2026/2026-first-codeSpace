import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_ANNUAL_PLAN_CATEGORIES,
  findAnnualPlanBySequence,
  getAnnualPlanCategories,
  getAnnualPlanDescriptionHeight,
  getAnnualPlanStats,
  getVisibleAnnualPlans,
  normalizeAnnualPlans,
} from "../src/services/annualPlans.ts";

const records = [
  { id: "active-old", sequence: 2, title: "学习 TypeScript", category: "学习", difficulty: "medium", description: "基础课程", progress: 60, created_at: "2026-01-01T00:00:00.000Z", updated_at: "2026-02-01T00:00:00.000Z", archived_at: null },
  { id: "active-new", sequence: 1, title: "规律运动", category: "健康", difficulty: "high", description: "每周三次", progress: 20, created_at: "2026-01-02T00:00:00.000Z", updated_at: "2026-03-01T00:00:00.000Z", archived_at: null },
  { id: "completed", sequence: 3, title: "读完十本书", category: "学习", difficulty: "low", description: "年度阅读", progress: 100, created_at: "2026-01-03T00:00:00.000Z", updated_at: "2026-04-01T00:00:00.000Z", archived_at: null },
  { id: "archived", sequence: null, title: "旧项目", category: "自定义", difficulty: null, description: "保留历史", progress: 80, created_at: "2026-01-04T00:00:00.000Z", updated_at: "2026-05-01T00:00:00.000Z", archived_at: "2026-05-02T00:00:00.000Z" },
];

test("normalizes annual plans by valid year and preserves old-data defaults", () => {
  assert.deepEqual(normalizeAnnualPlans(undefined), {});
  const normalized = normalizeAnnualPlans({
    "2026": [{ ...records[0], sequence: 0, difficulty: "unknown", progress: 999, archived_at: false }],
    "2027": [records[1]],
    "26": records,
  }, () => "generated", () => "2026-01-01T00:00:00.000Z");
  assert.equal(normalized["2026"][0].progress, 0);
  assert.equal(normalized["2026"][0].sequence, null);
  assert.equal(normalized["2026"][0].difficulty, null);
  assert.equal(normalized["2026"][0].archived_at, null);
  assert.equal(normalized["2027"][0].id, "active-new");
  assert.equal(normalized["2027"][0].difficulty, "high");
  assert.equal(normalized["26"], undefined);

  const legacyRecord = { ...records[0] };
  delete legacyRecord.difficulty;
  delete legacyRecord.sequence;
  const legacy = normalizeAnnualPlans({ "2028": [legacyRecord] })["2028"][0];
  assert.equal(legacy.difficulty, null);
  assert.equal(legacy.sequence, null);
});

test("derives fixed categories first and custom candidates only from active annual plans", () => {
  assert.deepEqual(getAnnualPlanCategories(records), DEFAULT_ANNUAL_PLAN_CATEGORIES);
  const categories = getAnnualPlanCategories([...records, { ...records[0], id: "custom", category: "兴趣" }]);
  assert.deepEqual(categories, [...DEFAULT_ANNUAL_PLAN_CATEGORIES, "兴趣"]);
});

test("filters annual plans by keyword, category, and status while keeping default order", () => {
  assert.deepEqual(getVisibleAnnualPlans(records).map((record) => record.id), ["active-new", "active-old"]);
  assert.deepEqual(getVisibleAnnualPlans(records, "阅读", "all", "completed").map((record) => record.id), ["completed"]);
  assert.deepEqual(getVisibleAnnualPlans(records, "", "健康", "in_progress").map((record) => record.id), ["active-new"]);
  assert.deepEqual(getVisibleAnnualPlans(records, "保留", "all", "archived").map((record) => record.id), ["archived"]);
  assert.deepEqual(getVisibleAnnualPlans(records, "", "all", "in_progress", "high").map((record) => record.id), ["active-new"]);
  assert.deepEqual(getVisibleAnnualPlans(records, "", "all", "archived", "unassessed").map((record) => record.id), ["archived"]);
  const restored = records.map((record) => record.id === "archived" ? { ...record, archived_at: null } : record);
  assert.equal(getVisibleAnnualPlans(restored, "旧项目").map((record) => record.id)[0], "archived");
});

test("orders numbered annual plans first and finds same-year sequence conflicts", () => {
  const unnumbered = { ...records[0], id: "unnumbered", sequence: null, progress: 10, updated_at: "2026-06-01T00:00:00.000Z" };
  assert.deepEqual(getVisibleAnnualPlans([...records, unnumbered]).map((record) => record.id), ["active-new", "active-old", "unnumbered"]);
  assert.equal(findAnnualPlanBySequence(records, 1)?.id, "active-new");
  assert.equal(findAnnualPlanBySequence(records, 1, "active-new"), undefined);
});

test("annual statistics include archived goals as historical records", () => {
  const stats = getAnnualPlanStats(records);
  assert.equal(stats.totalCount, 4);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.averageProgress, 65);
  assert.deepEqual(stats.categories.map((item) => [item.category, item.count, item.averageProgress]), [
    ["学习", 2, 80],
    ["健康", 1, 20],
    ["自定义", 1, 80],
  ]);
});

test("clamps annual plan description editor height to the adaptive range", () => {
  assert.equal(getAnnualPlanDescriptionHeight(Number.NaN), 80);
  assert.equal(getAnnualPlanDescriptionHeight(42), 80);
  assert.equal(getAnnualPlanDescriptionHeight(126.4), 127);
  assert.equal(getAnnualPlanDescriptionHeight(720), 360);
});
