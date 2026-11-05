import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  DEFAULT_ONLINE_EXPERIENCE_CATEGORIES,
  DEFAULT_ONLINE_EXPERIENCE_SOURCES,
  getOnlineExperienceCategories,
  getOnlineExperienceSources,
  getOnlineExperienceStats,
  getVisibleOnlineExperiences,
  normalizeOnlineExperiences,
} from "../src/services/onlineExperiences.ts";

const baseRecord = {
  id: "experience-1",
  title: "先明确验收标准",
  content: "开始做事前先写清楚完成标准。",
  scenario: "处理复杂任务时",
  source: "知乎",
  url: "https://example.com/experience",
  category: "工作",
  pinned: false,
  created_at: "2026-11-05T08:00:00.000Z",
  archived_at: null,
};

test("normalizes valid online experiences and drops incomplete records", () => {
  const normalized = normalizeOnlineExperiences([
    { ...baseRecord, title: " 先明确验收标准 ", scenario: undefined },
    { ...baseRecord, id: "missing-content", content: " " },
  ]);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].title, "先明确验收标准");
  assert.equal(normalized[0].scenario, "");
  assert.deepEqual(normalizeOnlineExperiences(undefined), []);
});

test("collects default and custom category and source options without duplicates", () => {
  const records = [
    baseRecord,
    { ...baseRecord, id: "experience-2", category: "职场", source: "即刻" },
    { ...baseRecord, id: "experience-3", category: " 工作 ", source: "知乎" },
    { ...baseRecord, id: "archived", category: "归档分类", source: "归档来源", archived_at: "2026-11-05T09:00:00.000Z" },
  ];
  const categories = getOnlineExperienceCategories(records);
  const sources = getOnlineExperienceSources(records);
  assert.deepEqual(categories.slice(0, DEFAULT_ONLINE_EXPERIENCE_CATEGORIES.length), DEFAULT_ONLINE_EXPERIENCE_CATEGORIES);
  assert.deepEqual(sources.slice(0, DEFAULT_ONLINE_EXPERIENCE_SOURCES.length), DEFAULT_ONLINE_EXPERIENCE_SOURCES);
  assert.equal(categories.filter((item) => item === "工作").length, 1);
  assert.equal(categories.includes("职场"), true);
  assert.equal(categories.includes("归档分类"), false);
  assert.equal(sources.includes("即刻"), true);
  assert.equal(sources.includes("归档来源"), false);
});

test("searches all useful fields and combines category and source filters", () => {
  const records = [
    baseRecord,
    { ...baseRecord, id: "experience-2", title: "买衣服先看面料", content: "不要只看版型。", scenario: "网购", category: "消费", source: "小红书", created_at: "2026-11-04T08:00:00.000Z" },
    { ...baseRecord, id: "experience-3", title: "沟通先复述", category: "人际", source: "知乎", pinned: true, created_at: "2026-11-03T08:00:00.000Z" },
    { ...baseRecord, id: "archived", archived_at: "2026-11-05T09:00:00.000Z" },
  ];
  assert.deepEqual(getVisibleOnlineExperiences(records).map((record) => record.id), ["experience-3", "experience-1", "experience-2"]);
  assert.deepEqual(getVisibleOnlineExperiences(records, "网购").map((record) => record.id), ["experience-2"]);
  assert.deepEqual(getVisibleOnlineExperiences(records, "", "工作", "知乎").map((record) => record.id), ["experience-1"]);
  assert.deepEqual(getVisibleOnlineExperiences(records, "", "消费", "知乎"), []);
});

test("calculates active totals and category and source counts", () => {
  const stats = getOnlineExperienceStats([
    baseRecord,
    { ...baseRecord, id: "experience-2", category: "工作", source: "知乎", created_at: "2026-11-01T08:00:00.000Z" },
    { ...baseRecord, id: "experience-3", category: "生活", source: "小红书", created_at: "2026-10-31T08:00:00.000Z" },
    { ...baseRecord, id: "archived", archived_at: "2026-11-05T09:00:00.000Z" },
  ], "2026-11");
  assert.equal(stats.total, 3);
  assert.equal(stats.monthCount, 2);
  assert.deepEqual(stats.categories, [{ name: "工作", count: 2 }, { name: "生活", count: 1 }]);
  assert.deepEqual(stats.sources, [{ name: "知乎", count: 2 }, { name: "小红书", count: 1 }]);
});

test("renders online experience fields, clickable statistics, and safe source links", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  assert.match(component, /export function OnlineExperiencePanel/);
  assert.match(component, /分类统计/);
  assert.match(component, /来源统计/);
  assert.match(component, /onCategoryFilterChange\(categoryFilter === item\.name \? "all" : item\.name\)/);
  assert.match(component, /搜索标题、内容、场景、来源或分类/);
  assert.match(component, /target="_blank" rel="noreferrer"/);
});
