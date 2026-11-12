import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  DEFAULT_LIFE_STAGES,
  getPastMemoryGroups,
  getPastMemoryStages,
  normalizePastMemories,
} from "../src/services/pastMemories.ts";

const baseRecord = {
  id: "memory-1",
  title: "第一次独自远行",
  content: "大学期间第一次独自去外地旅行。",
  life_stage: "大学",
  pinned: false,
  created_at: "2026-11-10T08:00:00.000Z",
  archived_at: null,
};

test("normalizes valid past memories and drops incomplete records", () => {
  const normalized = normalizePastMemories([
    { ...baseRecord, title: " 第一次独自远行 " },
    { ...baseRecord, id: "missing-stage", life_stage: " " },
  ]);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].title, "第一次独自远行");
  assert.deepEqual(normalizePastMemories(undefined), []);
});

test("collects preset stages before active custom stages in first-use order", () => {
  const stages = getPastMemoryStages([
    { ...baseRecord, id: "custom-later", life_stage: "第一次工作变动", created_at: "2026-11-02T08:00:00.000Z" },
    { ...baseRecord, id: "custom-earlier", life_stage: "毕业旅行", created_at: "2026-11-01T08:00:00.000Z" },
    { ...baseRecord, id: "custom-duplicate", life_stage: " 毕业旅行 ", created_at: "2026-11-03T08:00:00.000Z" },
    { ...baseRecord, id: "archived", life_stage: "不显示的阶段", archived_at: "2026-11-10T09:00:00.000Z" },
  ]);
  assert.deepEqual(stages.slice(0, DEFAULT_LIFE_STAGES.length), DEFAULT_LIFE_STAGES);
  assert.deepEqual(stages.slice(DEFAULT_LIFE_STAGES.length), ["毕业旅行", "第一次工作变动"]);
});

test("groups active memories by stage with stage-local pinning and combined filters", () => {
  const records = [
    baseRecord,
    { ...baseRecord, id: "memory-2", title: "毕业典礼", content: "和同学一起完成毕业。", pinned: true, created_at: "2026-11-09T08:00:00.000Z" },
    { ...baseRecord, id: "memory-3", title: "第一次实习", content: "在公司完成第一次实习。", life_stage: "工作初期", created_at: "2026-11-08T08:00:00.000Z" },
    { ...baseRecord, id: "archived", archived_at: "2026-11-10T09:00:00.000Z" },
  ];
  const groups = getPastMemoryGroups(records);
  assert.deepEqual(groups.map((group) => group.stage), ["大学", "工作初期"]);
  assert.deepEqual(groups[0].records.map((record) => record.id), ["memory-2", "memory-1"]);
  assert.deepEqual(getPastMemoryGroups(records, "实习").map((group) => group.stage), ["工作初期"]);
  assert.deepEqual(getPastMemoryGroups(records, "", "大学")[0].records.map((record) => record.id), ["memory-2", "memory-1"]);
});

test("renders a stage datalist, stage filter, and grouped past memory panel", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  assert.match(component, /export function PastMemoriesPanel/);
  assert.match(component, /id="past-memory-stages"/);
  assert.match(component, /全部人生阶段/);
  assert.match(component, /past-memory-group/);
});
