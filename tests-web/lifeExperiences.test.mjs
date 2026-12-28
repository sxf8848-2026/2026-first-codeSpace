import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  getLifeExperienceGroups,
  getVisibleLifeExperiences,
  normalizeLifeExperiences,
} from "../src/services/lifeExperiences.ts";

const records = [
  { id: "older", title: "旧经验", content: "先做起来。", experienced_on: "2026-11-30", created_at: "2026-11-30T08:00:00.000Z", updated_at: "2026-11-30T08:00:00.000Z" },
  { id: "newer", title: "新经验", content: "保持复盘。", experienced_on: "2026-12-07", created_at: "2026-12-07T08:00:00.000Z", updated_at: "2026-12-07T08:00:00.000Z" },
  { id: "same-day-later", title: "晚间经验", content: "晚上再想一遍。", experienced_on: "2026-12-07", created_at: "2026-12-07T10:00:00.000Z", updated_at: "2026-12-07T10:00:00.000Z" },
];

test("normalizes and filters invalid life experiences", () => {
  const normalized = normalizeLifeExperiences([...records, { id: "invalid", title: "", content: "缺少标题", experienced_on: "2026-12-07" }], () => "generated-id", () => "2026-12-08T08:00:00.000Z");
  assert.deepEqual(normalized.map((record) => record.id), records.map((record) => record.id));
});

test("groups life experiences by month and sorts recent dates first", () => {
  const groups = getLifeExperienceGroups(records);
  assert.deepEqual(groups.map((group) => group.month), ["2026-12", "2026-11"]);
  assert.deepEqual(groups[0].records.map((record) => record.id), ["same-day-later", "newer"]);
});

test("searches life experience title and content", () => {
  assert.deepEqual(getVisibleLifeExperiences(records, "复盘").map((record) => record.id), ["newer"]);
  assert.deepEqual(getVisibleLifeExperiences(records, "晚上").map((record) => record.id), ["same-day-later"]);
});

test("renders manual date, monthly groups, and edit/delete actions", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  assert.match(component, /LifeExperiencesPanel/);
  assert.match(component, /type="date"/);
  assert.match(component, /life-experience-group/);
  assert.match(component, /编辑人生经验/);
  assert.match(component, /删除人生经验/);
});
