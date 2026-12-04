import assert from "node:assert/strict";
import test from "node:test";
import {
  getSidebarGroupLabel,
  SIDEBAR_GROUPS,
  SIDEBAR_PRIMARY_ITEM,
} from "../src/services/sidebarNavigation.ts";

test("groups sidebar views by user intent in the expected order", () => {
  assert.deepEqual(
    SIDEBAR_GROUPS.map((group) => ({
      label: group.label,
      views: group.items.map((item) => item.view),
    })),
    [
      { label: "日常计划", views: ["habits", "daily", "monthly", "annualPlan", "delivery"] },
      { label: "个人管理", views: ["skincare", "reward", "aiPrelearning", "aiLearning", "aiAnimeDramas", "learnedContents", "onlineExperiences", "wardrobe", "pastMemories"] },
      { label: "阅读灵感", views: ["inspiration", "videoInspiration", "videoNotes", "dailyReading", "books"] },
      { label: "成长经验", views: ["metaLearning", "workExperience", "kindnessRecords", "studyGrowth", "marriagePrinciples"] },
      { label: "私人复盘", views: ["argumentReflection", "organizedContents", "divorcePlan"] },
    ],
  );
  assert.equal(
    SIDEBAR_GROUPS.flatMap((group) => group.items).find((item) => item.view === "delivery")?.label,
    "快递管理",
  );
});

test("keeps dashboard independent and sidebar views unique", () => {
  assert.deepEqual(SIDEBAR_PRIMARY_ITEM, {
    view: "dashboard",
    label: "总控台",
    icon: "dashboard",
    count: "dashboardCount",
  });
  const items = [SIDEBAR_PRIMARY_ITEM, ...SIDEBAR_GROUPS.flatMap((group) => group.items)];
  const views = items.map((item) => item.view);
  assert.equal(new Set(views).size, views.length);
  assert.deepEqual(
    items.filter((item) => "count" in item).map((item) => item.view),
    ["dashboard", "daily", "monthly", "delivery"],
  );
});

test("uses the complete sidebar configuration as the dashboard navigation source", () => {
  const dashboardNavigation = [SIDEBAR_PRIMARY_ITEM, ...SIDEBAR_GROUPS.flatMap((group) => group.items)];
  assert.equal(dashboardNavigation[0].view, "dashboard");
  assert.equal(dashboardNavigation.length, 28);
  assert.deepEqual(SIDEBAR_GROUPS.map((group) => group.items.length), [5, 9, 5, 5, 3]);
  assert.equal(new Set(dashboardNavigation.map((item) => item.view)).size, dashboardNavigation.length);
});

test("keeps every mind-map branch list tied to one first-level navigation group", () => {
  assert.equal(new Set(SIDEBAR_GROUPS.map((group) => group.label)).size, SIDEBAR_GROUPS.length);
  assert.ok(SIDEBAR_GROUPS.every((group) => group.items.length > 0));
  assert.equal(
    SIDEBAR_GROUPS.flatMap((group) => group.items).length,
    SIDEBAR_GROUPS.flatMap((group) => group.items.map((item) => item.view)).length,
  );
});

test("finds the group that should expand for the active view", () => {
  assert.equal(getSidebarGroupLabel("dashboard"), null);
  assert.equal(getSidebarGroupLabel("habits"), "日常计划");
  assert.equal(getSidebarGroupLabel("annualPlan"), "日常计划");
  assert.equal(getSidebarGroupLabel("dailyReading"), "阅读灵感");
  assert.equal(getSidebarGroupLabel("videoNotes"), "阅读灵感");
  assert.equal(getSidebarGroupLabel("workExperience"), "成长经验");
  assert.equal(getSidebarGroupLabel("kindnessRecords"), "成长经验");
  assert.equal(getSidebarGroupLabel("studyGrowth"), "成长经验");
  assert.equal(getSidebarGroupLabel("marriagePrinciples"), "成长经验");
  assert.equal(getSidebarGroupLabel("organizedContents"), "私人复盘");
  assert.equal(getSidebarGroupLabel("divorcePlan"), "私人复盘");
  assert.equal(getSidebarGroupLabel("skincare"), "个人管理");
  assert.equal(getSidebarGroupLabel("reward"), "个人管理");
  assert.equal(getSidebarGroupLabel("aiPrelearning"), "个人管理");
  assert.equal(getSidebarGroupLabel("aiLearning"), "个人管理");
  assert.equal(getSidebarGroupLabel("aiAnimeDramas"), "个人管理");
  assert.equal(getSidebarGroupLabel("learnedContents"), "个人管理");
  assert.equal(getSidebarGroupLabel("onlineExperiences"), "个人管理");
  assert.equal(getSidebarGroupLabel("wardrobe"), "个人管理");
  assert.equal(getSidebarGroupLabel("pastMemories"), "个人管理");
});

test("keeps every grouped view mapped to its own navigation section", () => {
  for (const group of SIDEBAR_GROUPS) {
    for (const item of group.items) {
      assert.equal(getSidebarGroupLabel(item.view), group.label);
    }
  }
});
