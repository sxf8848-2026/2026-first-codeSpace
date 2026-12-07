import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  applyRewardClaim,
  canReorderRewardRules,
  canClaimReward,
  buildRewardClaim,
  getRewardBreakdown,
  getRewardClaimMonths,
  getRewardExpenseTotalCents,
  getRewardPeriodKey,
  getRewardRulePagination,
  getPreviousWeeklyRewardKey,
  getRewardTotals,
  getVisibleRewardClaims,
  getVisibleRewardExpenses,
  getVisibleRewardRules,
  isRewardBackfillDateAllowed,
  isRewardClaimBackfill,
  isWeeklyRewardBackfillAllowed,
  normalizeRewardClaims,
  normalizeRewardExpenses,
  normalizeRewardRuleOrder,
  normalizeRewardRules,
  prependRewardRule,
  reorderRewardRules,
  toggleRewardRuleStatus,
} from "../src/services/rewards.ts";

const rules = [
  { id: "rule-1", sequence: 1, name: "早起早睡", mode: "fixed", period: "daily", amount_cents: 200, tiers: [], requires_content: false, description: "当天按计划作息", active: true, sort_order: 1, created_at: "2026-10-25T08:00:00.000Z", updated_at: "2026-10-25T08:00:00.000Z" },
  { id: "rule-2", sequence: 2, name: "完成学习计划", mode: "fixed", period: "daily", amount_cents: 500, tiers: [], requires_content: false, description: "完成今日学习", active: false, sort_order: 1, created_at: "2026-10-26T08:00:00.000Z", updated_at: "2026-10-26T08:00:00.000Z" },
];

const tieredRule = {
  id: "rule-3",
  name: "每日读书",
  mode: "tiered",
  period: "daily",
  amount_cents: null,
  tiers: [
    { name: "读书10分钟", amount_cents: 100 },
    { name: "读书20分钟", amount_cents: 200 },
    { name: "读书30分钟", amount_cents: 300 },
  ],
  requires_content: false,
  description: "按当天阅读时长领取",
  active: true,
  sequence: 3,
  sort_order: 2,
  created_at: "2026-10-27T08:00:00.000Z",
  updated_at: "2026-10-27T08:00:00.000Z",
};

const claims = [
  { id: "claim-1", rule_id: "rule-1", rule_name: "早起早睡", amount_cents: 200, tier_name: null, period: "daily", reward_date: "2026-10-27", claimed_at: "2026-10-27T07:30", content_title: "", content: "" },
  { id: "claim-2", rule_id: "rule-2", rule_name: "完成学习计划", amount_cents: 500, tier_name: null, period: "daily", reward_date: "2026-09-30", claimed_at: "2026-10-01T08:00", content_title: "", content: "" },
  { id: "claim-3", rule_id: "rule-1", rule_name: "早起早睡", amount_cents: 200, tier_name: null, period: "daily", reward_date: "2026-10-26", claimed_at: "2026-10-26T07:20", content_title: "", content: "" },
];

const weeklyTieredRule = { ...tieredRule, id: "rule-weekly", name: "每周跑步", period: "weekly" };

test("normalizes reward rules and claims", () => {
  const legacyRule = { ...rules[0], sequence: undefined, mode: undefined, period: undefined, tiers: undefined, sort_order: undefined, updated_at: undefined };
  assert.deepEqual(normalizeRewardRules([legacyRule])[0], { ...rules[0], sequence: null, updated_at: rules[0].created_at });
  assert.deepEqual(normalizeRewardRules([tieredRule]), [tieredRule]);
  assert.equal(normalizeRewardRules([{ ...tieredRule, period: undefined }])[0].period, null);
  assert.deepEqual(normalizeRewardRules([{ ...tieredRule, tiers: [tieredRule.tiers[1], tieredRule.tiers[0]] }]), []);
  assert.deepEqual(normalizeRewardRules([{ ...rules[0], amount_cents: 0 }]), []);
  const legacyClaim = { ...claims[0], tier_name: undefined, period: undefined, reward_date: undefined };
  delete legacyClaim.content_title;
  assert.deepEqual(normalizeRewardClaims([legacyClaim])[0], {
    ...claims[0],
    tier_name: null,
    content_type: null,
    source_url: "",
  });
  assert.deepEqual(normalizeRewardClaims([{ ...claims[0], claimed_at: "invalid" }]), []);
  assert.deepEqual(normalizeRewardRules(undefined), []);
  assert.deepEqual(normalizeRewardClaims(undefined), []);
});

test("filters reward rules by status and keyword", () => {
  assert.deepEqual(getVisibleRewardRules(rules).map((rule) => rule.id), ["rule-1"]);
  assert.deepEqual(getVisibleRewardRules(rules, "学习", "all").map((rule) => rule.id), ["rule-2"]);
  assert.deepEqual(getVisibleRewardRules(rules, "", "inactive").map((rule) => rule.id), ["rule-2"]);
});

test("paginates visible reward rules in groups of six and clamps invalid pages", () => {
  const records = Array.from({ length: 13 }, (_, index) => ({ ...rules[0], id: `rule-${index + 1}` }));
  assert.deepEqual(getRewardRulePagination(records, 2).rules.map((rule) => rule.id), ["rule-7", "rule-8", "rule-9", "rule-10", "rule-11", "rule-12"]);
  assert.deepEqual(getRewardRulePagination(records, 99), { rules: [records[12]], page: 3, pageCount: 3 });
  assert.deepEqual(getRewardRulePagination([], 3), { rules: [], page: 1, pageCount: 1 });
});

test("sorts numbered rules globally before unnumbered rules", () => {
  const records = [
    { ...rules[0], id: "numbered-8", sequence: 8 },
    { ...rules[1], id: "numbered-2", sequence: 2 },
    { ...rules[0], id: "unassigned-active", sequence: null, sort_order: 1 },
    { ...rules[1], id: "unassigned-inactive", sequence: null, sort_order: 1 },
  ];
  assert.deepEqual(getVisibleRewardRules(records, "", "all").map((rule) => rule.id), ["numbered-2", "numbered-8", "unassigned-active", "unassigned-inactive"]);
  assert.deepEqual(getVisibleRewardRules(records, "", "active").map((rule) => rule.id), ["numbered-8", "unassigned-active"]);
});

test("normalizes active and inactive reward rule order independently", () => {
  const oldRules = [
    { ...rules[0], id: "active-old", sequence: null, sort_order: undefined, created_at: "2026-10-20T08:00:00.000Z" },
    { ...rules[0], id: "active-new", sequence: null, sort_order: undefined, created_at: "2026-10-28T08:00:00.000Z" },
    { ...rules[1], id: "inactive-old", sequence: null, sort_order: undefined, created_at: "2026-10-21T08:00:00.000Z" },
    { ...rules[1], id: "inactive-new", sequence: null, sort_order: undefined, created_at: "2026-10-29T08:00:00.000Z" },
  ];
  const normalized = normalizeRewardRuleOrder(oldRules);
  const positions = Object.fromEntries(normalized.map((rule) => [rule.id, rule.sort_order]));
  assert.deepEqual(positions, { "active-old": 2, "active-new": 1, "inactive-old": 2, "inactive-new": 1 });
});

test("reorders reward rules only inside the same status group without mutating input", () => {
  const source = [
    { ...rules[0], id: "active-1", sequence: null, sort_order: 1 },
    { ...rules[0], id: "active-2", sequence: null, sort_order: 2 },
    { ...rules[0], id: "active-3", sequence: null, sort_order: 3 },
    { ...rules[1], id: "inactive-1", sequence: null, sort_order: 1 },
    { ...rules[1], id: "inactive-2", sequence: null, sort_order: 2 },
  ];
  const original = structuredClone(source);
  const movedToEnd = reorderRewardRules(source, "active-1", "active-3");
  assert.deepEqual(getVisibleRewardRules(movedToEnd, "", "active").map((rule) => rule.id), ["active-2", "active-3", "active-1"]);
  const movedToFront = reorderRewardRules(movedToEnd, "active-1", "active-2");
  assert.deepEqual(getVisibleRewardRules(movedToFront, "", "active").map((rule) => rule.id), ["active-1", "active-2", "active-3"]);
  assert.deepEqual(getVisibleRewardRules(movedToFront, "", "inactive").map((rule) => rule.id), ["inactive-1", "inactive-2"]);
  assert.deepEqual(reorderRewardRules(source, "active-1", "inactive-1"), source);
  assert.deepEqual(reorderRewardRules([{ ...rules[0], id: "numbered-1" }, { ...rules[0], id: "numbered-2", sequence: 2 }], "numbered-1", "numbered-2").map((rule) => rule.id), ["numbered-1", "numbered-2"]);
  assert.deepEqual(source, original);
});

test("keeps unnumbered rules behind numbered rules and moves them between status groups", () => {
  const newRule = { ...rules[0], id: "active-new", sequence: null, sort_order: 1 };
  const prepended = prependRewardRule(rules, newRule);
  assert.deepEqual(getVisibleRewardRules(prepended, "", "active").map((rule) => rule.id), ["rule-1", "active-new"]);
  const disabled = toggleRewardRuleStatus(prepended, "active-new");
  assert.deepEqual(getVisibleRewardRules(disabled, "", "active").map((rule) => rule.id), ["rule-1"]);
  assert.deepEqual(getVisibleRewardRules(disabled, "", "inactive").map((rule) => rule.id), ["rule-2", "active-new"]);
});

test("does not change unnumbered ordering when a numbered rule changes status", () => {
  const source = [
    { ...rules[0], id: "numbered", sequence: 1, sort_order: 9 },
    { ...rules[0], id: "unassigned-first", sequence: null, sort_order: 1 },
    { ...rules[0], id: "unassigned-second", sequence: null, sort_order: 2 },
  ];
  const toggled = toggleRewardRuleStatus(source, "numbered");
  assert.deepEqual(toggled.filter((rule) => rule.sequence === null).map((rule) => [rule.id, rule.sort_order]), [["unassigned-first", 1], ["unassigned-second", 2]]);
});

test("enables reward rule dragging only for an unfiltered status group outside edit mode", () => {
  assert.equal(canReorderRewardRules("", "active", null), true);
  assert.equal(canReorderRewardRules("", "inactive", null), true);
  assert.equal(canReorderRewardRules("关键词", "active", null), false);
  assert.equal(canReorderRewardRules("", "all", null), false);
  assert.equal(canReorderRewardRules("", "active", "rule-1"), false);
});

test("prevents duplicate same-day claims and disabled rule claims", () => {
  assert.equal(canClaimReward(rules[0], claims, "2026-10-27"), false);
  assert.equal(canClaimReward(rules[0], claims, "2026-10-28"), true);
  assert.equal(canClaimReward(rules[1], claims, "2026-10-28"), false);
  assert.equal(canClaimReward(tieredRule, [], "2026-10-28", tieredRule.tiers[0]), true);
  assert.equal(canClaimReward(tieredRule, [], "2026-10-28"), false);
});

test("allows instant content rewards to be claimed repeatedly on the same day", () => {
  const instantRule = { ...rules[0], id: "instant-rule", name: "整理内容", period: "instant", requires_content: true };
  assert.equal(canClaimReward(instantRule, [], "2026-10-28"), true);
  const first = applyRewardClaim(instantRule, [], "2026-10-28", "2026-10-28T08:00", null, () => "instant-1", "整理了一篇关于沟通的文章", "沟通文章");
  const second = applyRewardClaim(instantRule, first.claims, "2026-10-28", "2026-10-28T09:00", null, () => "instant-2", "整理了一个 AI 视频", "AI 视频");
  assert.equal(second.claims.length, 2);
  assert.deepEqual(second.claims.map((claim) => claim.content), ["整理了一个 AI 视频", "整理了一篇关于沟通的文章"]);
  assert.deepEqual(second.claims.map((claim) => claim.content_title), ["AI 视频", "沟通文章"]);
  const sourced = applyRewardClaim(instantRule, second.claims, "2026-10-28", "2026-10-28T10:00", null, () => "instant-3", "整理来源内容", "来源视频", "video", "https://example.com/video");
  assert.deepEqual(sourced.claims[0].content_type, "video");
  assert.equal(sourced.claims[0].source_url, "https://example.com/video");
  assert.throws(() => buildRewardClaim(instantRule, "2026-10-28", "2026-10-28T10:00", null, () => "instant-3", "内容"), /必须填写整理标题和内容/);
});

test("builds reward claims with rule name and amount snapshots", () => {
  const claim = buildRewardClaim(rules[0], "2026-10-27", "2026-10-28T07:30", null, () => "claim-new");
  assert.deepEqual(claim, {
    id: "claim-new",
    rule_id: "rule-1",
    rule_name: "早起早睡",
    amount_cents: 200,
    tier_name: null,
    period: "daily",
    reward_date: "2026-10-27",
    claimed_at: "2026-10-28T07:30",
    content_title: "",
    content: "",
    content_type: null,
    source_url: "",
  });
  assert.deepEqual(buildRewardClaim(tieredRule, "2026-10-28", "2026-10-28T08:00", tieredRule.tiers[1], () => "claim-tiered"), {
    id: "claim-tiered",
    rule_id: "rule-3",
    rule_name: "每日读书",
    amount_cents: 200,
    tier_name: "读书20分钟",
    period: "daily",
    reward_date: "2026-10-28",
    claimed_at: "2026-10-28T08:00",
    content_title: "",
    content: "",
    content_type: null,
    source_url: "",
  });
});

test("upgrades a tiered reward by the difference while keeping one daily claim", () => {
  const first = applyRewardClaim(tieredRule, [], "2026-10-27", "2026-10-28T08:00", tieredRule.tiers[0], () => "claim-tiered");
  assert.equal(first.added_cents, 100);
  const upgraded = applyRewardClaim(tieredRule, first.claims, "2026-10-27", "2026-10-28T09:30", tieredRule.tiers[2]);
  assert.equal(upgraded.added_cents, 200);
  assert.equal(upgraded.claims.length, 1);
  assert.deepEqual(upgraded.claims[0], {
    id: "claim-tiered",
    rule_id: "rule-3",
    rule_name: "每日读书",
    amount_cents: 300,
    tier_name: "读书30分钟",
    period: "daily",
    reward_date: "2026-10-27",
    claimed_at: "2026-10-28T09:30",
    content_title: "",
    content: "",
    content_type: null,
    source_url: "",
  });
  assert.equal(applyRewardClaim(tieredRule, upgraded.claims, "2026-10-27", "2026-10-28T10:00", tieredRule.tiers[1]), null);
  assert.equal(applyRewardClaim(tieredRule, upgraded.claims, "2026-10-27", "2026-10-28T10:00", tieredRule.tiers[2]), null);
});

test("does not apply a converted rule mode until the next day", () => {
  const fixedSnapshot = [{ ...claims[0], rule_id: tieredRule.id, reward_date: "2026-10-28", claimed_at: "2026-10-28T07:30" }];
  assert.equal(canClaimReward(tieredRule, fixedSnapshot, "2026-10-28", tieredRule.tiers[2]), false);
  assert.equal(canClaimReward(tieredRule, fixedSnapshot, "2026-10-29", tieredRule.tiers[0]), true);
});

test("uses one Monday key for a weekly reward and resets next week", () => {
  assert.equal(getRewardPeriodKey(weeklyTieredRule, "2026-10-26"), "2026-10-26");
  assert.equal(getRewardPeriodKey(weeklyTieredRule, "2026-11-01"), "2026-10-26");
  assert.equal(getRewardPeriodKey(weeklyTieredRule, "2026-11-02"), "2026-11-02");
  assert.equal(getRewardPeriodKey(tieredRule, "2026-11-01"), "2026-11-01");
});

test("upgrades a weekly tiered reward by the difference while keeping one weekly claim", () => {
  const weekKey = getRewardPeriodKey(weeklyTieredRule, "2026-10-30");
  const first = applyRewardClaim(weeklyTieredRule, [], weekKey, "2026-10-30T08:00", weeklyTieredRule.tiers[0], () => "claim-weekly");
  assert.equal(first.added_cents, 100);
  assert.equal(first.claims[0].period, "weekly");
  const upgraded = applyRewardClaim(weeklyTieredRule, first.claims, weekKey, "2026-11-01T09:00", weeklyTieredRule.tiers[2]);
  assert.equal(upgraded.added_cents, 200);
  assert.equal(upgraded.claims.length, 1);
  assert.equal(upgraded.claims[0].reward_date, "2026-10-26");
  assert.equal(upgraded.claims[0].amount_cents, 300);
  assert.equal(applyRewardClaim(weeklyTieredRule, upgraded.claims, weekKey, "2026-11-01T10:00", weeklyTieredRule.tiers[1]), null);
  assert.equal(canClaimReward(weeklyTieredRule, upgraded.claims, "2026-11-02", weeklyTieredRule.tiers[0]), true);
});

test("rejects upgrading a claim created under another reward period", () => {
  const dailyClaim = buildRewardClaim(tieredRule, "2026-10-26", "2026-10-30T08:00", tieredRule.tiers[0], () => "daily-claim");
  assert.equal(canClaimReward(weeklyTieredRule, [{ ...dailyClaim, rule_id: weeklyTieredRule.id }], "2026-10-26", weeklyTieredRule.tiers[2]), false);
});

test("calculates current-month and all-time totals", () => {
  assert.deepEqual(getRewardTotals(claims, "2026-10"), { monthCents: 400, totalCents: 900 });
  assert.deepEqual(getRewardTotals(claims.filter((claim) => claim.id !== "claim-1"), "2026-10"), { monthCents: 200, totalCents: 700 });
});

test("groups the historical total by rule without mutating claims", () => {
  const history = [
    { id: "claim-a1", rule_id: "rule-a", rule_name: "旧名称", amount_cents: 100, tier_name: "10分钟", period: "daily", reward_date: "2026-10-27", claimed_at: "2026-10-27T08:00" },
    { id: "claim-b1", rule_id: "rule-b", rule_name: "早睡", amount_cents: 200, tier_name: null, period: "daily", reward_date: "2026-10-28", claimed_at: "2026-10-28T22:00" },
    { id: "claim-a2", rule_id: "rule-a", rule_name: "每日读书", amount_cents: 200, tier_name: "20分钟", period: "daily", reward_date: "2026-10-26", claimed_at: "2026-10-29T09:00" },
    { id: "claim-c1", rule_id: "rule-c", rule_name: "运动", amount_cents: 200, tier_name: null, period: "daily", reward_date: "2026-10-29", claimed_at: "2026-10-29T10:00" },
  ];
  const original = structuredClone(history);

  const breakdown = getRewardBreakdown(history);

  assert.deepEqual(breakdown.map((group) => group.rule_id), ["rule-a", "rule-c", "rule-b"]);
  assert.deepEqual(breakdown[0], {
    rule_id: "rule-a",
    rule_name: "每日读书",
    total_cents: 300,
    completion_count: 2,
    latest_reward_date: "2026-10-27",
    claims: [history[0], history[2]],
  });
  assert.equal(breakdown.reduce((total, group) => total + group.total_cents, 0), 700);
  assert.equal(breakdown.reduce((total, group) => total + group.completion_count, 0), history.length);
  assert.deepEqual(history, original);
});

test("renders the historical reward breakdown as a single-expand accordion", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

  assert.match(component, /const \[expandedRewardBreakdownRuleId, setExpandedRewardBreakdownRuleId\] = useState<string \| null>\(null\)/);
  assert.match(component, /setExpandedRewardBreakdownRuleId\(isExpanded \? null : group\.rule_id\)/);
  assert.match(component, /aria-expanded=\{isExpanded\}/);
  assert.match(component, /完成 \{group\.completion_count\} 次 · 最近奖励：\{group\.latest_reward_date\}/);
  assert.match(component, /\{isExpanded \? <div className="reward-breakdown-details"/);
  assert.match(component, /setExpandedRewardBreakdownRuleId\(null\); setShowRewardBreakdown\(true\);/);
  assert.match(styles, /\.reward-breakdown-group-heading:focus-visible\s*\{[^}]*outline:/s);
  assert.match(styles, /\.reward-breakdown-group\.expanded \.reward-breakdown-group-total svg\s*\{[^}]*rotate\(180deg\)/s);
});

test("allows backfill only for the previous seven complete local days", () => {
  assert.equal(isRewardBackfillDateAllowed("2026-10-28", "2026-10-29"), true);
  assert.equal(isRewardBackfillDateAllowed("2026-10-22", "2026-10-29"), true);
  assert.equal(isRewardBackfillDateAllowed("2026-10-29", "2026-10-29"), false);
  assert.equal(isRewardBackfillDateAllowed("2026-10-21", "2026-10-29"), false);
  assert.equal(isRewardBackfillDateAllowed("2026-02-31", "2026-10-29"), false);
});

test("allows weekly backfill only for the previous complete natural week", () => {
  assert.equal(getPreviousWeeklyRewardKey("2026-10-30"), "2026-10-19");
  assert.equal(isWeeklyRewardBackfillAllowed("2026-10-19", "2026-10-30"), true);
  assert.equal(isWeeklyRewardBackfillAllowed("2026-10-26", "2026-10-30"), false);
  assert.equal(isWeeklyRewardBackfillAllowed("2026-10-12", "2026-10-30"), false);
});

test("marks weekly claims as backfill only when claimed outside their reward week", () => {
  const currentWeekClaim = buildRewardClaim(weeklyTieredRule, "2026-10-26", "2026-11-01T09:00", weeklyTieredRule.tiers[0], () => "weekly-current");
  const previousWeekClaim = { ...currentWeekClaim, id: "weekly-backfill", reward_date: "2026-10-19" };
  assert.equal(isRewardClaimBackfill(currentWeekClaim), false);
  assert.equal(isRewardClaimBackfill(previousWeekClaim), true);
  assert.equal(isRewardClaimBackfill(claims[1]), true);
});

test("attributes a cross-month weekly reward to the month containing Monday", () => {
  const weeklyClaim = buildRewardClaim(weeklyTieredRule, "2026-10-26", "2026-11-01T09:00", weeklyTieredRule.tiers[1], () => "weekly-cross-month");
  assert.deepEqual(getRewardTotals([weeklyClaim], "2026-10"), { monthCents: 200, totalCents: 200 });
  assert.deepEqual(getRewardTotals([weeklyClaim], "2026-11"), { monthCents: 0, totalCents: 200 });
  assert.deepEqual(getRewardClaimMonths([weeklyClaim]), ["2026-10"]);
});

test("filters and sorts reward claims and collects months", () => {
  assert.deepEqual(getVisibleRewardClaims(claims, "早起", "2026-10").map((claim) => claim.id), ["claim-1", "claim-3"]);
  assert.deepEqual(getVisibleRewardClaims([{ ...claims[0], tier_name: "读书30分钟" }], "30分钟").map((claim) => claim.id), ["claim-1"]);
  assert.deepEqual(getRewardClaimMonths(claims), ["2026-10", "2026-09"]);
});

test("normalizes, sorts and totals reward expenses without mutating records", () => {
  const expenses = normalizeRewardExpenses([
    { id: "expense-a", purpose: "买书", amount_cents: 500, consumed_on: "2026-11-02", note: "", created_at: "2026-11-02T08:00:00.000Z", updated_at: "2026-11-02T08:00:00.000Z" },
    { id: "expense-b", purpose: "买课程", amount_cents: 300, consumed_on: "2026-11-02", note: "", created_at: "2026-11-02T09:00:00.000Z", updated_at: "2026-11-02T09:00:00.000Z" },
    { id: "expense-c", purpose: "买工具", amount_cents: 50, consumed_on: "2026-10-31", note: "", created_at: "2026-10-31T08:00:00.000Z", updated_at: "2026-10-31T08:00:00.000Z" },
    { id: "invalid", purpose: "", amount_cents: 0, consumed_on: "2026-11-01", note: "", created_at: "2026-11-01T08:00:00.000Z", updated_at: "2026-11-01T08:00:00.000Z" },
  ]);
  const original = structuredClone(expenses);

  assert.deepEqual(getVisibleRewardExpenses(expenses).map((expense) => expense.id), ["expense-b", "expense-a", "expense-c"]);
  assert.equal(getRewardExpenseTotalCents(expenses), 850);
  assert.deepEqual(expenses, original);
  assert.deepEqual(normalizeRewardExpenses(undefined), []);
});

test("renders reward expense tracking and balance states", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /奖励消费/);
  assert.match(component, /已消费/);
  assert.match(component, /可用余额/);
  assert.match(component, /className="dialog reward-expense-dialog"/);
  assert.match(component, /onSaveExpense/);
  assert.match(styles, /\.reward-expense-dialog\s*\{/);
  assert.match(styles, /\.reward-balance\.overdrawn/);
});

test("shows the personal reward calculation start note below the page title", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /<h1>个人奖励<\/h1><p className="reward-start-note">个人奖励系统从2026-10-28开始计算<\/p>/);
  assert.match(styles, /\.reward-start-note\s*\{[^}]*color:\s*var\(--muted\)/s);
});

test("renders reward rules as elevated cards with valid theme tokens", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(styles, /\.reward-rule-item\s*\{[^}]*border:\s*1px solid var\(--border\);[^}]*border-left:\s*3px solid var\(--brand\);[^}]*border-radius:\s*6px;[^}]*background:\s*var\(--panel-subtle\);[^}]*box-shadow:/s);
  assert.match(styles, /\.reward-rule-item:hover\s*\{[^}]*border-color:\s*var\(--border-strong\);[^}]*box-shadow:/s);
  assert.match(styles, /\.reward-rule-item\.inactive\s*\{[^}]*border-left-color:\s*var\(--muted\);[^}]*opacity:\s*0\.72;/s);
  assert.match(component, /className="reward-card-header"[\s\S]*?className="reward-card-tags"[\s\S]*?reward-status-badge \$\{statusTone\}/);
  assert.match(styles, /\.reward-card-header\s*\{[^}]*justify-content:\s*space-between;[^}]*border-bottom:\s*1px solid var\(--border\);/s);
  assert.match(styles, /\.reward-card-tags span,[\s\S]*?\.reward-status-badge\s*\{[^}]*border-radius:\s*999px;/s);
  assert.doesNotMatch(component, /className="reward-tier-list"/);
  assert.doesNotMatch(styles, /\.reward-tier-list/);
});

test("uses hierarchical reward card actions and explicit tier selection", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /className="primary-button reward-claim-button"/);
  assert.match(component, /className="reward-backfill-button"/);
  assert.match(component, /className="reward-icon-action"[\s\S]*?aria-label=\{`编辑规则：\$\{rule\.name\}`\}/);
  assert.match(component, /className="reward-toggle-button"/);
  assert.match(component, /useState<Record<string, number \| "">>\(\{\}\)/);
  assert.match(component, /<option value="">请选择达成档位<\/option>/);
  assert.match(component, /setTierSelections\(\(current\) => \(\{ \.\.\.current, \[rule\.id\]: "" \}\)\)/);
  assert.match(component, /setBackfillDate\(event\.target\.value\); setBackfillTierIndex\(""\);/);
  assert.match(component, /backfillTierIndex !== "" \? backfillTierIndex : undefined/);
  assert.match(styles, /\.reward-rule-item\s*\{[^}]*grid-template-columns:\s*1fr;[^}]*grid-template-rows:\s*minmax\(0, 1fr\) auto;/s);
  assert.match(styles, /\.reward-rule-item:not\(\.editing\) \.reward-actions\s*\{[^}]*border-top:\s*1px solid var\(--border\);/s);
  assert.match(styles, /\.reward-actions \.reward-claim-button\s*\{[^}]*color:\s*white;[^}]*background:\s*var\(--brand\);/s);
  assert.match(styles, /\.reward-actions \.reward-backfill-button\s*\{[^}]*color:\s*var\(--brand-strong\);[^}]*background:\s*transparent;/s);
});

test("uses a two-column reward rule grid only on wide screens", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /reward-rule-item[^`]*editingRuleId === rule\.id \? "editing" : ""/);
  assert.match(styles, /@media \(min-width: 1400px\)\s*\{[\s\S]*?\.reward-rule-list\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\);/);
  assert.match(styles, /\.reward-rule-item\.editing\s*\{[^}]*grid-column:\s*1 \/ -1;/s);
  assert.match(styles, /\.reward-rule-item:not\(\.editing\) \.reward-actions select\s*\{[^}]*flex:\s*1 1 100%;/s);
  assert.match(styles, /\.reward-rule-list > \.personal-empty\s*\{[^}]*grid-column:\s*1 \/ -1;/s);
});

test("renders rule pagination and prevents page changes while editing", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /<nav className="reward-rule-pagination" aria-label="奖励规则分页">/);
  assert.match(component, /disabled=\{editingRuleId !== null \|\| rulePage === 1\}/);
  assert.match(component, /disabled=\{editingRuleId !== null\} aria-current=\{page === rulePage \? "page" : undefined\}/);
  assert.match(styles, /\.reward-rule-pagination,\s*\.reward-rule-page-numbers\s*\{[^}]*justify-content:\s*center;/s);
  assert.match(styles, /\.reward-rule-pagination button\.active\s*\{[^}]*background:\s*var\(--brand\);/s);
});

test("uses a desktop-only reward rule drag handle with clear feedback", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /canReorderRewardRules\(ruleQuery, ruleStatusFilter, editingRuleId\)/);
  assert.match(component, /const canDragRule = dragEnabled && rule\.sequence === null;/);
  assert.match(component, /placeholder="序号，必填"/);
  assert.match(component, /rule\.sequence === null \? "未编号" : `#\$\{rule\.sequence\}`/);
  assert.match(component, /className="reward-drag-handle"[\s\S]*?draggable[\s\S]*?onDragStart=/);
  assert.match(component, /onDrop=\{\(event\) => \{[\s\S]*?onReorderRule\(draggingRuleId, rule\.id\)/);
  assert.match(styles, /\.reward-drag-handle\s*\{[^}]*display:\s*none;/s);
  assert.match(styles, /@media \(hover: hover\) and \(pointer: fine\)\s*\{[\s\S]*?\.reward-drag-handle\s*\{[^}]*display:\s*inline-flex;/);
  assert.match(styles, /\.reward-rule-item\.dragging\s*\{[^}]*opacity:/s);
  assert.match(styles, /\.reward-rule-item\.drag-over\s*\{[^}]*border-color:\s*var\(--brand\)/s);
});
