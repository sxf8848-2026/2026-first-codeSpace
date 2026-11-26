import assert from "node:assert/strict";
import test from "node:test";
import {
  getMarriagePrincipleCategories,
  getVisibleMarriagePrinciples,
  normalizeMarriagePrinciples,
} from "../src/services/marriagePrinciples.ts";

const records = [
  { id: "principle-1", category: "沟通", title: "先倾听再回应", content: "先复述对方的感受，再表达自己的需要。", pinned: false, created_at: "2026-11-01T08:00:00.000Z", archived_at: null },
  { id: "principle-2", category: "财务", title: "大额支出共同决定", content: "超过约定金额的消费提前沟通。", pinned: true, created_at: "2026-11-02T08:00:00.000Z", archived_at: null },
  { id: "principle-3", category: "沟通", title: "暂停升级争执", content: "情绪过高时先暂停，约定时间再讨论。", pinned: false, created_at: "2026-11-03T08:00:00.000Z", archived_at: "2026-11-04T08:00:00.000Z" },
];

test("normalizes usable marriage principles and drops incomplete records", () => {
  const normalized = normalizeMarriagePrinciples([
    { category: " 沟通 ", title: " 倾听 ", content: " 先理解再回应 ", pinned: true, created_at: "2026-11-01T08:00:00.000Z" },
    { category: "财务", title: "", content: "共同决策" },
  ], () => "generated", () => "2026-11-05T08:00:00.000Z");
  assert.deepEqual(normalized, [{
    id: "generated",
    category: "沟通",
    title: "倾听",
    content: "先理解再回应",
    pinned: true,
    created_at: "2026-11-01T08:00:00.000Z",
    archived_at: null,
  }]);
});

test("shows active principles with pinned records first and supports search and category filtering", () => {
  assert.deepEqual(getVisibleMarriagePrinciples(records).map((record) => record.id), ["principle-2", "principle-1"]);
  assert.deepEqual(getVisibleMarriagePrinciples(records, "感受").map((record) => record.id), ["principle-1"]);
  assert.deepEqual(getVisibleMarriagePrinciples(records, "", "沟通").map((record) => record.id), ["principle-1"]);
});

test("collects active custom categories in Chinese sort order", () => {
  assert.deepEqual(getMarriagePrincipleCategories(records), ["财务", "沟通"]);
});
