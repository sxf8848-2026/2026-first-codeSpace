import assert from "node:assert/strict";
import test from "node:test";
import { getVisibleOrganizedContents, organizedContentTitle } from "../src/services/organizedContents.ts";

const claims = [
  { id: "daily", rule_id: "daily-rule", rule_name: "早起", amount_cents: 100, tier_name: null, period: "daily", reward_date: "2026-12-03", claimed_at: "2026-12-03T08:00", content_title: "", content: "" },
  { id: "instant-old", rule_id: "organize", rule_name: "整理内容", amount_cents: 500, tier_name: null, period: "instant", reward_date: "2026-12-02", claimed_at: "2026-12-02T09:00", content_title: "", content: "旧整理内容" },
  { id: "instant-new", rule_id: "organize", rule_name: "整理内容", amount_cents: 500, tier_name: null, period: "instant", reward_date: "2026-12-03", claimed_at: "2026-12-03T10:00", content_title: "AI 视频", content: "整理了一段 AI 工作流视频。" },
];

test("shows only instant reward claims, newest first, and searches title or content", () => {
  assert.deepEqual(getVisibleOrganizedContents(claims).map((claim) => claim.id), ["instant-new", "instant-old"]);
  assert.deepEqual(getVisibleOrganizedContents(claims, "AI 视频").map((claim) => claim.id), ["instant-new"]);
  assert.deepEqual(getVisibleOrganizedContents(claims, "旧整理").map((claim) => claim.id), ["instant-old"]);
});

test("uses an editable placeholder for instant claims created before titles were added", () => {
  assert.equal(organizedContentTitle(claims[1]), "未命名整理");
  assert.equal(organizedContentTitle(claims[2]), "AI 视频");
});
