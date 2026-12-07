import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  normalizePendingOrganizedContents,
  organizedContentTypeLabel,
} from "../src/services/pendingOrganizedContents.ts";

test("normalizes pending organized contents and sorts newest first", () => {
  const records = normalizePendingOrganizedContents([
    { id: "old", title: " 旧文章 ", content_type: "article", source_url: " https://example.com/article ", created_at: "2026-12-01T08:00:00.000Z", updated_at: "2026-12-01T08:00:00.000Z" },
    { id: "new", title: "新视频", content_type: "video", source_url: "", created_at: "2026-12-02T08:00:00.000Z", updated_at: "2026-12-02T08:00:00.000Z" },
    { id: "invalid", title: " ", content_type: "video", source_url: "", created_at: "2026-12-02T08:00:00.000Z", updated_at: "2026-12-02T08:00:00.000Z" },
  ]);
  assert.deepEqual(records.map((record) => record.id), ["new", "old"]);
  assert.deepEqual(records[1], { id: "old", title: "旧文章", content_type: "article", source_url: "https://example.com/article", created_at: "2026-12-01T08:00:00.000Z", updated_at: "2026-12-01T08:00:00.000Z" });
  assert.equal(organizedContentTypeLabel("article"), "文章");
  assert.equal(organizedContentTypeLabel("video"), "视频");
  assert.equal(organizedContentTypeLabel(null), null);
});

test("renders the pending content foldout and reward transfer actions", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.match(component, /待整理内容[\s\S]*?加入待整理[\s\S]*?领取奖励/);
  assert.match(component, /pending-organized-content-panel[\s\S]*?ContentRewardClaimDialog/);
  assert.match(component, /source_url[\s\S]*?查看来源/);
  assert.match(app, /rewardClaims: result\.claims,[\s\S]*?pendingOrganizedContents: pendingContentId[\s\S]*?filter\(\(item\) => item\.id !== pendingContentId\)/);
});
