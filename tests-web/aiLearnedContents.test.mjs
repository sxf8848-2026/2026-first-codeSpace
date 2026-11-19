import assert from "node:assert/strict";
import test from "node:test";
import {
  getAiLearnedContentMonths,
  getAiLearnedContentStats,
  getVisibleAiLearnedContents,
  normalizeAiLearnedContents,
} from "../src/services/aiLearnedContents.ts";

const records = [
  { id: "article", type: "article", direction: "llm", title: "大模型文章", completed_on: "2026-10-30", source: "公众号", url: "", takeaway: "学会拆解提示", created_at: "2026-10-30T08:00:00.000Z", updated_at: "2026-10-30T08:00:00.000Z" },
  { id: "course", type: "course", direction: "agent", title: "智能体课程", completed_on: "2026-10-30", source: "在线课堂", url: "", takeaway: "理解工具调用", created_at: "2026-10-30T09:00:00.000Z", updated_at: "2026-10-30T09:00:00.000Z" },
  { id: "book", type: "book", direction: "rag", title: "RAG 实战", completed_on: "2026-09-12", source: "纸质书", url: "", takeaway: "理解检索增强", created_at: "2026-09-12T08:00:00.000Z", updated_at: "2026-09-12T08:00:00.000Z" },
  { id: "video", type: "video", direction: "ai_tools", title: "AI 工具视频", completed_on: "2025-12-01", source: "B站", url: "", takeaway: "学习自动化", created_at: "2025-12-01T08:00:00.000Z", updated_at: "2025-12-01T08:00:00.000Z" },
];

test("sorts AI learning records by completion date then creation time without mutating input", () => {
  const source = [...records];
  assert.deepEqual(getVisibleAiLearnedContents(source).map((record) => record.id), ["course", "article", "book", "video"]);
  assert.deepEqual(source, records);
});

test("filters AI learning records by keyword, type, direction and month together", () => {
  assert.deepEqual(getVisibleAiLearnedContents(records, "拆解").map((record) => record.id), ["article"]);
  assert.deepEqual(getVisibleAiLearnedContents(records, "在线课堂").map((record) => record.id), ["course"]);
  assert.deepEqual(getVisibleAiLearnedContents(records, "", "book", "rag").map((record) => record.id), ["book"]);
  assert.deepEqual(getVisibleAiLearnedContents(records, "RAG", "book", "rag", "2026-09").map((record) => record.id), ["book"]);
  assert.deepEqual(getVisibleAiLearnedContents(records, "RAG", "book", "rag", "2026-10"), []);
});

test("collects AI learning completion months in descending order", () => {
  assert.deepEqual(getAiLearnedContentMonths(records), ["2026-10", "2026-09", "2025-12"]);
});

test("calculates independent totals, type and direction counts, and a zero-filled trend", () => {
  const stats = getAiLearnedContentStats(records, "2026-10");
  assert.equal(stats.total, 4);
  assert.equal(stats.currentMonth, 2);
  assert.deepEqual(stats.typeCounts, { article: 1, course: 1, book: 1, video: 1, other: 0 });
  assert.deepEqual(stats.directionCounts, { llm: 1, prompt_engineering: 0, rag: 1, agent: 1, ai_tools: 1, ml_foundations: 0, other: 0 });
  assert.equal(stats.trend.length, 12);
  assert.deepEqual(stats.trend[0], { month: "2025-11", count: 0 });
  assert.deepEqual(stats.trend.find((item) => item.month === "2025-12"), { month: "2025-12", count: 1 });
  assert.deepEqual(stats.trend.at(-1), { month: "2026-10", count: 2 });
});

test("normalizes old and partial AI learning data", () => {
  assert.deepEqual(normalizeAiLearnedContents(undefined), []);
  const normalized = normalizeAiLearnedContents([{
    title: " 大模型文章 ", type: "article", direction: "unknown", completed_on: "2026-02-30", source: " 来源 ", url: " example.com ", takeaway: " 收获 ", created_at: "2026-10-01T08:00:00.000Z",
  }], () => "generated", () => "2026-10-01T09:00:00.000Z", () => "2026-10-30");
  assert.deepEqual(normalized[0], {
    id: "generated", type: "article", direction: "other", title: "大模型文章", completed_on: "2026-10-30", source: "来源", url: "example.com", takeaway: "收获", prelearning_id: null, created_at: "2026-10-01T08:00:00.000Z", updated_at: "2026-10-01T08:00:00.000Z",
  });
});
