import assert from "node:assert/strict";
import test from "node:test";
import {
  getAiPrelearningStats,
  getVisibleAiPrelearningRecords,
  normalizeAiPrelearningRecords,
} from "../src/services/aiPrelearning.ts";

const records = [
  { id: "medium", title: "提示工程课程", type: "course", direction: "prompt_engineering", priority: "medium", source: "平台 A", url: "", note: "", created_at: "2026-11-01T08:00:00.000Z", updated_at: "2026-11-02T08:00:00.000Z", transferred_at: null, ai_learning_id: null },
  { id: "high", title: "智能体视频", type: "video", direction: "agent", priority: "high", source: "B站", url: "", note: "包含工具调用案例", created_at: "2026-11-01T08:00:00.000Z", updated_at: "2026-11-01T08:00:00.000Z", transferred_at: null, ai_learning_id: null },
  { id: "transferred", title: "RAG 视频", type: "video", direction: "rag", priority: "high", source: "课程站", url: "", note: "", created_at: "2026-10-01T08:00:00.000Z", updated_at: "2026-11-03T08:00:00.000Z", transferred_at: "2026-11-03T08:00:00.000Z", ai_learning_id: "learning-1" },
];

test("AI预学习默认优先展示待学内容，并按优先级和更新时间排序", () => {
  assert.deepEqual(getVisibleAiPrelearningRecords(records).map((record) => record.id), ["high", "medium"]);
  assert.deepEqual(getVisibleAiPrelearningRecords(records, "", "all", "all", "all", "transferred").map((record) => record.id), ["transferred"]);
});

test("AI预学习筛选可组合搜索、类型、方向和优先级", () => {
  assert.deepEqual(getVisibleAiPrelearningRecords(records, "B站", "video", "agent", "high").map((record) => record.id), ["high"]);
  assert.deepEqual(getVisibleAiPrelearningRecords(records, "工具调用", "video", "agent", "high").map((record) => record.id), ["high"]);
  assert.deepEqual(getVisibleAiPrelearningRecords(records, "课程", "course", "prompt_engineering", "medium").map((record) => record.id), ["medium"]);
});

test("AI预学习统计只计算待学内容", () => {
  assert.deepEqual(getAiPrelearningStats(records), { pending: 2, highPriority: 1, video: 1, course: 1 });
});

test("AI预学习旧数据缺失时为空，部分数据补齐默认值", () => {
  assert.deepEqual(normalizeAiPrelearningRecords(undefined), []);
  const normalized = normalizeAiPrelearningRecords([{ title: " 视频 ", type: "invalid", direction: "invalid", priority: "invalid", source: " 来源 ", url: " link ", ai_learning_id: "learning", transferred_at: null }], () => "new", () => "2026-11-01T08:00:00.000Z");
  assert.deepEqual(normalized[0], {
    id: "new", title: "视频", type: "video", direction: "other", priority: "medium", source: "来源", url: "link", note: "",
    created_at: "2026-11-01T08:00:00.000Z", updated_at: "2026-11-01T08:00:00.000Z", transferred_at: null, ai_learning_id: null,
  });
});
