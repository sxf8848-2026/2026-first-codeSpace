import assert from "node:assert/strict";
import test from "node:test";
import { isValidPrefsPayload, isValidTodosPayload } from "../server/schema.mjs";

const validTodo = {
  id: "task-1",
  text: "起床",
  status: 1,
  priority: "medium",
  is_must_do: false,
  tag: 1,
  description: "",
  created_at: "2026-09-12 08:00",
  done_at: null,
};

const validWeeklyTask = {
  id: "weekly-1",
  text: "完成周总结",
  done: false,
  created_at: "2026-09-12 08:00",
  done_at: null,
};

const validAwesomeRecord = {
  id: "awesome-1",
  text: "完成了一次很顺的重构",
  created_at: "2026-09-12 08:30",
};

const validMonthlyTask = {
  id: "monthly-1",
  text: "完成月度总结",
  description: "整理本月关键成果和待改进项",
  done: false,
  created_at: "2026-09-12 08:40",
  done_at: null,
};

const validDelivery = {
  id: "delivery-1",
  sequence: 128,
  name: "技术书籍",
  platform: "京东",
  note: "到站后周末去取",
  purchased_at: "2026-09-13",
  status: "pending",
  created_at: "2026-09-13 09:00",
  picked_at: null,
  archived_at: null,
};

const validHabit = {
  id: "habit-1",
  name: "阅读",
  note: "每天至少 10 分钟",
  created_at: "2026-09-13 09:10",
  archived_at: null,
};

const validInspiration = {
  id: "inspiration-1",
  title: "灵感标题",
  body: "这里记录正文",
  pinned: false,
  created_at: "2026-09-14T08:00:00.000Z",
  archived_at: null,
};

const validMetaLearningAbility = {
  id: "meta-learning-1",
  name: "费曼学习法",
  summary: "用自己的话解释概念",
  usage: "用于检验是否真正理解知识点",
  mastery: "mastered",
  created_at: "2026-09-14T08:10:00.000Z",
  archived_at: null,
};

const validVideoInspiration = {
  id: "video-inspiration-1",
  channel: "B站",
  title: "高价值视频",
  content: "这里整理视频内容",
  url: "https://example.com/video",
  pinned: false,
  created_at: "2026-09-14T08:20:00.000Z",
  archived_at: null,
};

const validVideoNote = {
  id: "video-note-1",
  title: "关于长期主义",
  quote: "慢就是快",
  reflection: "持续行动比短期冲刺更重要",
  source: "抖音 · 某账号",
  url: "https://example.com/note",
  pinned: false,
  created_at: "2026-10-20T08:20:00.000Z",
  archived_at: null,
};

const validWorkExperience = {
  id: "work-experience-1",
  title: "需求评审经验",
  body: "提前列出风险点和验收口径",
  month: "2026-09",
  pinned: false,
  created_at: "2026-09-15T08:30:00.000Z",
  archived_at: null,
};

const validMarriagePrinciple = {
  id: "marriage-principle-1",
  category: "沟通",
  title: "先倾听再回应",
  content: "先复述对方的感受，再表达自己的需要。",
  pinned: false,
  created_at: "2026-11-26T08:00:00.000Z",
  archived_at: null,
};

const validOnlineExperience = {
  id: "online-experience-1",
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

const validPastMemory = {
  id: "past-memory-1",
  title: "第一次独自远行",
  content: "大学期间第一次独自去外地旅行。",
  life_stage: "大学",
  pinned: false,
  created_at: "2026-11-10T08:00:00.000Z",
  archived_at: null,
};

const validLifeExperience = {
  id: "life-experience-1",
  title: "先完成，再优化",
  content: "今天意识到，持续交付比等待完美更重要。",
  experienced_on: "2026-12-07",
  created_at: "2026-12-07T08:00:00.000Z",
  updated_at: "2026-12-07T08:00:00.000Z",
};

const validDailyReading = {
  id: "daily-reading-1",
  title: "保持清醒",
  body: "把注意力放回当下能做的事情。",
  source: "个人笔记",
  sort_order: 1,
  created_at: "2026-09-17T08:00:00.000Z",
  archived_at: null,
};

const validArgumentReflection = {
  id: "argument-reflection-1",
  topic: "沟通节奏不同",
  occurred_at: "2026-09-18T20:30",
  content: "讨论安排时彼此打断。下次先复述对方的重点，再表达自己的需求。",
  created_at: "2026-09-18T20:40:00.000Z",
  archived_at: null,
};

const validDivorcePlan = {
  id: "divorce-plan-1",
  title: "居住安排沟通",
  occurred_at: "2026-10-16T20:30",
  content: "讨论后续居住安排和需要继续确认的问题。",
  created_at: "2026-10-16T20:40:00.000Z",
  archived_at: null,
};

const validBook = {
  id: "book-1",
  title: "原则",
  author: "瑞·达利欧",
  note: "记录值得回看的观点",
  status: "want_to_read",
  created_at: "2026-09-19T08:00:00.000Z",
  updated_at: "2026-09-19T08:00:00.000Z",
};

const validKindnessRecord = {
  id: "kindness-1",
  title: "帮助同事排查问题",
  occurred_at: "2026-10-20T09:30",
  content: "一起定位并解决了接口报错。",
  created_at: "2026-10-20T09:40:00.000Z",
};

const validStudyGrowthRecord = {
  id: "study-growth-1",
  type: "method",
  title: "费曼学习法",
  title_size: 22,
  content: "用自己的话解释知识点。",
  content_markdown: "**用自己的话解释知识点。**",
  source: "学习笔记",
  created_at: "2026-10-26T08:00:00.000Z",
  updated_at: "2026-10-26T08:00:00.000Z",
};

const validSkincareProduct = {
  id: "skin-1",
  name: "修护精华",
  brand: "品牌甲",
  category: "精华",
  description: "晚间使用",
  created_at: "2026-10-27T08:00:00.000Z",
  updated_at: "2026-10-27T08:00:00.000Z",
};

const validRewardRule = {
  id: "reward-rule-1",
  sequence: 1,
  name: "早起早睡",
  mode: "fixed",
  period: "daily",
  amount_cents: 200,
  tiers: [],
  requires_content: false,
  description: "当天按计划作息",
  active: true,
  sort_order: 1,
  created_at: "2026-10-27T08:00:00.000Z",
  updated_at: "2026-10-27T08:00:00.000Z",
};

const validTieredRewardRule = {
  ...validRewardRule,
  id: "reward-rule-2",
  sequence: 2,
  name: "每日读书",
  mode: "tiered",
  period: "daily",
  amount_cents: null,
  tiers: [
    { name: "读书10分钟", amount_cents: 100 },
    { name: "读书20分钟", amount_cents: 200 },
  ],
};

const validRewardClaim = {
  id: "reward-claim-1",
  rule_id: "reward-rule-1",
  rule_name: "早起早睡",
  amount_cents: 200,
  tier_name: null,
  period: "daily",
  reward_date: "2026-10-27",
  claimed_at: "2026-10-27T07:30",
  content_title: "",
  content: "",
  content_type: null,
  source_url: "",
};

const validPendingOrganizedContent = {
  id: "pending-organized-1",
  title: "待整理的视频",
  content_type: "video",
  source_url: "https://example.com/video",
  created_at: "2026-12-07T08:00:00.000Z",
  updated_at: "2026-12-07T08:00:00.000Z",
};

const validRewardExpense = {
  id: "reward-expense-1",
  purpose: "购买一本书",
  amount_cents: 500,
  consumed_on: "2026-10-30",
  note: "奖励自己",
  created_at: "2026-10-30T08:00:00.000Z",
  updated_at: "2026-10-30T08:00:00.000Z",
};

const validLearnedContent = {
  id: "learned-content-1",
  type: "article",
  title: "高价值文章",
  completed_on: "2026-10-30",
  source: "公众号",
  url: "https://example.com/article",
  takeaway: "学会拆解复杂问题。",
  created_at: "2026-10-30T08:00:00.000Z",
  updated_at: "2026-10-30T08:00:00.000Z",
};

const validAiLearnedContent = {
  ...validLearnedContent,
  id: "ai-learned-content-1",
  title: "大模型学习文章",
  direction: "llm",
  prelearning_id: null,
};

const validAiPrelearningRecord = {
  id: "ai-prelearning-1",
  title: "智能体课程",
  type: "course",
  direction: "agent",
  priority: "high",
  source: "课程平台",
  url: "https://example.com/course",
  note: "先学习智能体流程。",
  created_at: "2026-11-19T08:00:00.000Z",
  updated_at: "2026-11-19T08:00:00.000Z",
  transferred_at: null,
  ai_learning_id: null,
};

const validAiAnimeDrama = {
  id: "ai-anime-drama-1",
  sequence: 1,
  rating: "SSS",
  title: "星河纪元",
  genre: "科幻",
  watched_on: "2026-11-03",
  source: "抖音 · 某账号",
  url: "https://example.com/ai-anime",
  recommendation: "世界观完整，节奏紧凑，值得推荐。",
  created_at: "2026-11-03T08:00:00.000Z",
  updated_at: "2026-11-03T08:00:00.000Z",
};

const validWardrobeItem = {
  id: "wardrobe-1",
  name: "白色上衣",
  category: "上衣",
  purchased_on: "2026-10-30",
  price_cents: 1299,
  source: "淘宝",
  note: "秋季穿",
  created_at: "2026-10-30T08:00:00.000Z",
  updated_at: "2026-10-30T08:00:00.000Z",
  archived_at: null,
};

const validAnnualPlan = {
  id: "annual-plan-1",
  sequence: 1,
  title: "完成年度学习目标",
  category: "学习",
  difficulty: "medium",
  description: "完成三门课程",
  progress: 60,
  created_at: "2026-01-01T08:00:00.000Z",
  updated_at: "2026-11-01T08:00:00.000Z",
  archived_at: null,
};

function makeTodosPayload(overrides = {}) {
  return {
    version: 42,
    todos: {
      "2026-09-12": [validTodo],
    },
    weeklyTodos: {
      "2026-09-07": [validWeeklyTask],
    },
    awesomeRecords: {
      "2026-09-12": [validAwesomeRecord],
    },
    monthlyTodos: {
      "2026-09": [validMonthlyTask],
    },
    deliveries: [validDelivery],
    habits: [validHabit],
    habitChecks: {
      "2026-09-13": {
        "habit-1": true,
      },
    },
    inspirations: [validInspiration],
    metaLearningAbilities: [validMetaLearningAbility],
    videoInspirations: [validVideoInspiration],
    videoNotes: [validVideoNote],
    workExperiences: [validWorkExperience],
    marriagePrinciples: [validMarriagePrinciple],
    dailyReadings: [validDailyReading],
    argumentReflections: [validArgumentReflection],
    divorcePlans: [validDivorcePlan],
    books: [validBook],
    kindnessRecords: [validKindnessRecord],
    studyGrowthRecords: [validStudyGrowthRecord],
    skincareCategories: ["洁面", "精华", "其他"],
    skincareProducts: [validSkincareProduct],
    rewardRules: [validRewardRule],
    rewardClaims: [validRewardClaim],
    rewardExpenses: [validRewardExpense],
    pendingOrganizedContents: [validPendingOrganizedContent],
    learnedContents: [validLearnedContent],
    aiLearnedContents: [validAiLearnedContent],
    aiPrelearningRecords: [],
    aiAnimeDramas: [validAiAnimeDrama],
    onlineExperiences: [validOnlineExperience],
    wardrobeItems: [validWardrobeItem],
    pastMemories: [validPastMemory],
    lifeExperiences: [validLifeExperience],
    annualPlans: { "2026": [validAnnualPlan] },
    default_applied: ["2026-09-12"],
    auto_carry_applied: ["2026-09-12"],
    ...overrides,
  };
}

test("validates todos payload with awesome records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload()), true);
});

test("validates the daily task must-do marker", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-09-12": [{ ...validTodo, is_must_do: true }] } })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-09-12": [{ ...validTodo, is_must_do: "yes" }] } })), false);
  const missing = { ...validTodo };
  delete missing.is_must_do;
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-09-12": [missing] } })), false);
});

test("validates automatic carry-over markers", () => {
  const missing = makeTodosPayload();
  delete missing.auto_carry_applied;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ auto_carry_applied: ["2026-11-10"] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ auto_carry_applied: ["invalid-day"] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ auto_carry_applied: [false] })), false);
});

test("validates online experience records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [validOnlineExperience] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [{ ...validOnlineExperience, scenario: "", url: "" }] })), true);
  const missing = makeTodosPayload();
  delete missing.onlineExperiences;
  assert.equal(isValidTodosPayload(missing), false);
  for (const field of ["title", "content", "source", "category"]) {
    assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [{ ...validOnlineExperience, [field]: " " }] })), false);
  }
  assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [{ ...validOnlineExperience, scenario: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [{ ...validOnlineExperience, url: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [{ ...validOnlineExperience, pinned: "yes" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ onlineExperiences: [{ ...validOnlineExperience, archived_at: false }] })), false);
});

test("validates past memory records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ pastMemories: [validPastMemory] })), true);
  const missing = makeTodosPayload();
  delete missing.pastMemories;
  assert.equal(isValidTodosPayload(missing), false);
  for (const field of ["title", "content", "life_stage"]) {
    assert.equal(isValidTodosPayload(makeTodosPayload({ pastMemories: [{ ...validPastMemory, [field]: " " }] })), false);
  }
  assert.equal(isValidTodosPayload(makeTodosPayload({ pastMemories: [{ ...validPastMemory, pinned: "yes" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ pastMemories: [{ ...validPastMemory, archived_at: false }] })), false);
});

test("validates life experience records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ lifeExperiences: [validLifeExperience] })), true);
  const missing = makeTodosPayload();
  delete missing.lifeExperiences;
  assert.equal(isValidTodosPayload(missing), false);
  for (const field of ["title", "content"]) {
    assert.equal(isValidTodosPayload(makeTodosPayload({ lifeExperiences: [{ ...validLifeExperience, [field]: " " }] })), false);
  }
  assert.equal(isValidTodosPayload(makeTodosPayload({ lifeExperiences: [{ ...validLifeExperience, experienced_on: "2026-02-30" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ lifeExperiences: [{ ...validLifeExperience, updated_at: "invalid" }] })), false);
});

test("validates annual plan records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [validAnnualPlan] } })), true);
  const missing = makeTodosPayload();
  delete missing.annualPlans;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "202": [validAnnualPlan] } })), false);
  for (const field of ["title", "category"]) {
    assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, [field]: " " }] } })), false);
  }
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, difficulty: null }] } })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, sequence: null }] } })), true);
  const missingSequence = { ...validAnnualPlan };
  delete missingSequence.sequence;
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [missingSequence] } })), false);
  for (const sequence of [0, -1, 1.5]) {
    assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, sequence }] } })), false);
  }
  const missingDifficulty = { ...validAnnualPlan };
  delete missingDifficulty.difficulty;
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [missingDifficulty] } })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, difficulty: "urgent" }] } })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, progress: 101 }] } })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, progress: 1.5 }] } })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ annualPlans: { "2026": [{ ...validAnnualPlan, description: false }] } })), false);
});

test("validates reward expense records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [validRewardExpense] })), true);
  const missing = makeTodosPayload();
  delete missing.rewardExpenses;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [{ ...validRewardExpense, purpose: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [{ ...validRewardExpense, amount_cents: 0 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [{ ...validRewardExpense, amount_cents: 1.5 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [{ ...validRewardExpense, consumed_on: "2026-02-30" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [{ ...validRewardExpense, created_at: "invalid" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardExpenses: [{ ...validRewardExpense, note: false }] })), false);
});

test("validates pending organized contents and reward source fields", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ pendingOrganizedContents: [validPendingOrganizedContent] })), true);
  const missing = makeTodosPayload();
  delete missing.pendingOrganizedContents;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ pendingOrganizedContents: [{ ...validPendingOrganizedContent, content_type: "course" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ pendingOrganizedContents: [{ ...validPendingOrganizedContent, source_url: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, content_type: "video", source_url: "https://example.com/source" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, content_type: "course" }] })), false);
});

test("accepts old daily reading cursor fields for backward compatibility", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ dailyReadingCursorId: "legacy-reading" })), true);
});

test("validates personal learned content records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [validLearnedContent] })), true);
});

test("rejects missing or invalid personal learned content records", () => {
  const missing = makeTodosPayload();
  delete missing.learnedContents;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [{ ...validLearnedContent, type: "podcast" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [{ ...validLearnedContent, title: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [{ ...validLearnedContent, takeaway: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [{ ...validLearnedContent, completed_on: "2026-02-30" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [{ ...validLearnedContent, created_at: "invalid" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ learnedContents: [{ ...validLearnedContent, updated_at: false }] })), false);
});

test("validates independent AI learning records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [validAiLearnedContent] })), true);
  const missing = makeTodosPayload();
  delete missing.aiLearnedContents;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [{ ...validAiLearnedContent, direction: "computer_vision" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [{ ...validAiLearnedContent, title: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [{ ...validAiLearnedContent, takeaway: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [{ ...validAiLearnedContent, completed_on: "2026-02-30" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [{ ...validAiLearnedContent, updated_at: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [{ ...validAiLearnedContent, prelearning_id: false }] })), false);
});

test("validates AI预学习 records and their transfer association", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiPrelearningRecords: [validAiPrelearningRecord] })), true);
  const missing = makeTodosPayload();
  delete missing.aiPrelearningRecords;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiPrelearningRecords: [{ ...validAiPrelearningRecord, type: "article" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiPrelearningRecords: [{ ...validAiPrelearningRecord, priority: "urgent" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiPrelearningRecords: [{ ...validAiPrelearningRecord, note: 1 }] })), false);
  const missingNote = { ...validAiPrelearningRecord };
  delete missingNote.note;
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiPrelearningRecords: [missingNote] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiPrelearningRecords: [{ ...validAiPrelearningRecord, transferred_at: "invalid" }] })), false);

  const linkedLearning = { ...validAiLearnedContent, id: "ai-learning-linked", prelearning_id: validAiPrelearningRecord.id };
  const linkedPrelearning = { ...validAiPrelearningRecord, ai_learning_id: linkedLearning.id, transferred_at: "2026-11-19T09:00:00.000Z" };
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [linkedLearning], aiPrelearningRecords: [linkedPrelearning] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [linkedLearning], aiPrelearningRecords: [validAiPrelearningRecord] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiLearnedContents: [validAiLearnedContent], aiPrelearningRecords: [linkedPrelearning] })), false);
});

test("validates AI anime drama records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [validAiAnimeDrama] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, rating: "SS" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, rating: "S" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, sequence: null }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, rating: null }] })), true);
  const missing = makeTodosPayload();
  delete missing.aiAnimeDramas;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, title: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, recommendation: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, watched_on: "2026-02-30" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, url: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, updated_at: "invalid" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, sequence: 0 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, sequence: 1.5 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, sequence: "1" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, rating: "sss" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, rating: "A" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ aiAnimeDramas: [{ ...validAiAnimeDrama, rating: "" }] })), false);
});

test("validates wardrobe item records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ wardrobeItems: [validWardrobeItem] })), true);
  const missing = makeTodosPayload();
  delete missing.wardrobeItems;
  assert.equal(isValidTodosPayload(missing), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ wardrobeItems: [{ ...validWardrobeItem, name: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ wardrobeItems: [{ ...validWardrobeItem, category: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ wardrobeItems: [{ ...validWardrobeItem, purchased_on: "2026-02-30" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ wardrobeItems: [{ ...validWardrobeItem, price_cents: 1.5 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ wardrobeItems: [{ ...validWardrobeItem, archived_at: "invalid" }] })), false);
});

test("rejects todos payload without awesomeRecords", () => {
  const payload = makeTodosPayload();
  delete payload.awesomeRecords;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects awesome records grouped by invalid day key", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        awesomeRecords: {
          today: [validAwesomeRecord],
        },
      }),
    ),
    false,
  );
});

test("rejects empty awesome record text", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        awesomeRecords: {
          "2026-09-12": [{ ...validAwesomeRecord, text: " " }],
        },
      }),
    ),
    false,
  );
});

test("rejects todos payload without monthlyTodos", () => {
  const payload = makeTodosPayload();
  delete payload.monthlyTodos;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects monthly todos grouped by invalid month key", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        monthlyTodos: {
          "2026-09-12": [validMonthlyTask],
        },
      }),
    ),
    false,
  );
});

test("rejects empty monthly todo title", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        monthlyTodos: {
          "2026-09": [{ ...validMonthlyTask, text: " " }],
        },
      }),
    ),
    false,
  );
});

test("rejects monthly todo with invalid done type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        monthlyTodos: {
          "2026-09": [{ ...validMonthlyTask, done: "no" }],
        },
      }),
    ),
    false,
  );
});

test("rejects todos payload without deliveries", () => {
  const payload = makeTodosPayload();
  delete payload.deliveries;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects deliveries when the value is not an array", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ deliveries: { current: [validDelivery] } })),
    false,
  );
});

test("rejects empty delivery name", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, name: " " }] })),
    false,
  );
});

test("rejects empty delivery platform", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, platform: " " }] })),
    false,
  );
});

test("accepts returned deliveries and rejects invalid delivery status", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, status: "returned" }] })), true);
  for (const status of ["returning", "", null, undefined]) {
    const delivery = { ...validDelivery, status };
    if (status === undefined) delete delivery.status;
    assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [delivery] })), false);
  }
});

test("accepts delivery archive timestamps and rejects invalid archive values", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, archived_at: "2026-11-01T08:00:00.000Z" }] })),
    true,
  );
  assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, archived_at: false }] })), false);
  const delivery = { ...validDelivery };
  delete delivery.archived_at;
  assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [delivery] })), true);
});

test("rejects delivery without purchased_at", () => {
  const delivery = { ...validDelivery };
  delete delivery.purchased_at;
  assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [delivery] })), false);
});

test("rejects delivery with invalid purchased_at", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, purchased_at: false }] })),
    false,
  );
});

test("accepts negative and unnumbered delivery sequences and rejects invalid values", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, sequence: null }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [{ ...validDelivery, sequence: -1 }] })), true);
  for (const sequence of [0, 1.5, "128", Number.MAX_SAFE_INTEGER + 1, undefined]) {
    const delivery = { ...validDelivery, sequence };
    if (sequence === undefined) delete delivery.sequence;
    assert.equal(isValidTodosPayload(makeTodosPayload({ deliveries: [delivery] })), false);
  }
});

test("rejects duplicate delivery sequences in the global list", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ deliveries: [validDelivery, { ...validDelivery, id: "delivery-2" }] })),
    false,
  );
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        deliveries: [
          { ...validDelivery, id: "negative-1", sequence: -1 },
          { ...validDelivery, id: "negative-2", sequence: -1 },
        ],
      }),
    ),
    false,
  );
});

test("rejects todos payload without habits", () => {
  const payload = makeTodosPayload();
  delete payload.habits;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects empty habit name", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        habits: [{ ...validHabit, name: " " }],
      }),
    ),
    false,
  );
});

test("rejects habit without note", () => {
  const habit = { ...validHabit };
  delete habit.note;
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        habits: [habit],
      }),
    ),
    false,
  );
});

test("rejects habit with invalid note type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        habits: [{ ...validHabit, note: null }],
      }),
    ),
    false,
  );
});

test("rejects habit with invalid archived_at type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        habits: [{ ...validHabit, archived_at: false }],
      }),
    ),
    false,
  );
});

test("validates the automatic wake-up habit marker", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ habits: [{ ...validHabit, habit_type: "wake_before_0730" }] })),
    true,
  );
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ habits: [{ ...validHabit, habit_type: "other" }] })),
    false,
  );
});

test("rejects todos payload without habitChecks", () => {
  const payload = makeTodosPayload();
  delete payload.habitChecks;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects habit checks grouped by invalid day key", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        habitChecks: {
          today: {
            "habit-1": true,
          },
        },
      }),
    ),
    false,
  );
});

test("rejects habit check with invalid checked type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        habitChecks: {
          "2026-09-13": {
            "habit-1": "yes",
          },
        },
      }),
    ),
    false,
  );
});

test("rejects todos payload without inspirations", () => {
  const payload = makeTodosPayload();
  delete payload.inspirations;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects empty inspiration title", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        inspirations: [{ ...validInspiration, title: " " }],
      }),
    ),
    false,
  );
});

test("rejects inspiration with invalid body type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        inspirations: [{ ...validInspiration, body: null }],
      }),
    ),
    false,
  );
});

test("rejects inspiration with invalid pinned type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        inspirations: [{ ...validInspiration, pinned: "yes" }],
      }),
    ),
    false,
  );
});

test("rejects inspiration with invalid archived_at type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        inspirations: [{ ...validInspiration, archived_at: false }],
      }),
    ),
    false,
  );
});

test("rejects todos payload without metaLearningAbilities", () => {
  const payload = makeTodosPayload();
  delete payload.metaLearningAbilities;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects empty meta learning ability name", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        metaLearningAbilities: [{ ...validMetaLearningAbility, name: " " }],
      }),
    ),
    false,
  );
});

test("rejects meta learning ability with missing summary", () => {
  const ability = { ...validMetaLearningAbility };
  delete ability.summary;
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        metaLearningAbilities: [ability],
      }),
    ),
    false,
  );
});

test("rejects meta learning ability with invalid mastery", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        metaLearningAbilities: [{ ...validMetaLearningAbility, mastery: "expert" }],
      }),
    ),
    false,
  );
});

test("rejects meta learning ability with invalid archived_at type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        metaLearningAbilities: [{ ...validMetaLearningAbility, archived_at: false }],
      }),
    ),
    false,
  );
});

test("rejects todos payload without videoInspirations", () => {
  const payload = makeTodosPayload();
  delete payload.videoInspirations;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects empty video inspiration channel", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        videoInspirations: [{ ...validVideoInspiration, channel: " " }],
      }),
    ),
    false,
  );
});

test("rejects empty video inspiration title", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        videoInspirations: [{ ...validVideoInspiration, title: " " }],
      }),
    ),
    false,
  );
});

test("rejects video inspiration with missing content", () => {
  const record = { ...validVideoInspiration };
  delete record.content;
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        videoInspirations: [record],
      }),
    ),
    false,
  );
});

test("rejects video inspiration with invalid pinned type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        videoInspirations: [{ ...validVideoInspiration, pinned: "yes" }],
      }),
    ),
    false,
  );
});

test("rejects video inspiration with invalid archived_at type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        videoInspirations: [{ ...validVideoInspiration, archived_at: false }],
      }),
    ),
    false,
  );
});

test("rejects todos payload without videoNotes", () => {
  const payload = makeTodosPayload();
  delete payload.videoNotes;
  assert.equal(isValidTodosPayload(payload), false);
});

test("accepts video note with only a quote or only a reflection", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ videoNotes: [{ ...validVideoNote, reflection: "" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ videoNotes: [{ ...validVideoNote, quote: "" }] })), true);
});

test("rejects video note with empty title", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ videoNotes: [{ ...validVideoNote, title: " " }] })), false);
});

test("rejects video note without a quote or reflection", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ videoNotes: [{ ...validVideoNote, quote: " ", reflection: " " }] })),
    false,
  );
});

test("rejects video note with invalid pinned type", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ videoNotes: [{ ...validVideoNote, pinned: "yes" }] })), false);
});

test("rejects video note with invalid archived_at type", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ videoNotes: [{ ...validVideoNote, archived_at: false }] })), false);
});

test("rejects todos payload without workExperiences", () => {
  const payload = makeTodosPayload();
  delete payload.workExperiences;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects empty work experience title", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [{ ...validWorkExperience, title: " " }],
      }),
    ),
    false,
  );
});

test("rejects work experience with missing body", () => {
  const record = { ...validWorkExperience };
  delete record.body;
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [record],
      }),
    ),
    false,
  );
});

test("rejects work experience with empty body", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [{ ...validWorkExperience, body: " " }],
      }),
    ),
    false,
  );
});

test("rejects work experience with missing month", () => {
  const record = { ...validWorkExperience };
  delete record.month;
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [record],
      }),
    ),
    false,
  );
});

test("rejects work experience with invalid month", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [{ ...validWorkExperience, month: "2026-9" }],
      }),
    ),
    false,
  );
});

test("rejects work experience with invalid pinned type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [{ ...validWorkExperience, pinned: "yes" }],
      }),
    ),
    false,
  );
});

test("rejects work experience with invalid archived_at type", () => {
  assert.equal(
    isValidTodosPayload(
      makeTodosPayload({
        workExperiences: [{ ...validWorkExperience, archived_at: false }],
      }),
    ),
    false,
  );
});

test("validates marriage principles and rejects invalid required fields", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ marriagePrinciples: [validMarriagePrinciple] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ marriagePrinciples: [{ ...validMarriagePrinciple, category: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ marriagePrinciples: [{ ...validMarriagePrinciple, title: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ marriagePrinciples: [{ ...validMarriagePrinciple, content: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ marriagePrinciples: [{ ...validMarriagePrinciple, pinned: "yes" }] })), false);
});

test("rejects todos payload without marriagePrinciples", () => {
  const payload = makeTodosPayload();
  delete payload.marriagePrinciples;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects todos payload without daily readings", () => {
  const payload = makeTodosPayload();
  delete payload.dailyReadings;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects daily reading with empty title", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ dailyReadings: [{ ...validDailyReading, title: " " }] })),
    false,
  );
});

test("rejects daily reading with empty body", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ dailyReadings: [{ ...validDailyReading, body: " " }] })),
    false,
  );
});

test("rejects daily reading with invalid source", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ dailyReadings: [{ ...validDailyReading, source: false }] })),
    false,
  );
});

test("rejects daily reading with invalid archived_at", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ dailyReadings: [{ ...validDailyReading, archived_at: false }] })),
    false,
  );
});

test("rejects daily reading with invalid sort order", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ dailyReadings: [{ ...validDailyReading, sort_order: 0 }] })),
    false,
  );
});

test("rejects todos payload without argumentReflections", () => {
  const payload = makeTodosPayload();
  delete payload.argumentReflections;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects todos payload without books", () => {
  const payload = makeTodosPayload();
  delete payload.books;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects todos payload without divorcePlans", () => {
  const payload = makeTodosPayload();
  delete payload.divorcePlans;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects book with empty title", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ books: [{ ...validBook, title: " " }] })), false);
});

test("rejects book with invalid status", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ books: [{ ...validBook, status: "finished" }] })), false);
});

test("rejects book with invalid updated_at", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ books: [{ ...validBook, updated_at: false }] })), false);
});

test("rejects argument reflection with empty topic", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ argumentReflections: [{ ...validArgumentReflection, topic: " " }] })), false);
});

test("rejects argument reflection with invalid occurred_at", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ argumentReflections: [{ ...validArgumentReflection, occurred_at: "2026-09-18 20:30" }] })), false);
});

test("rejects argument reflection with empty content", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ argumentReflections: [{ ...validArgumentReflection, content: " " }] })), false);
});

test("rejects argument reflection with invalid content type", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ argumentReflections: [{ ...validArgumentReflection, content: false }] })), false);
});

test("rejects argument reflection with invalid archived_at", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ argumentReflections: [{ ...validArgumentReflection, archived_at: false }] })), false);
});

test("rejects divorce plan with empty title", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ divorcePlans: [{ ...validDivorcePlan, title: " " }] })), false);
});

test("rejects divorce plan with invalid occurred_at", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ divorcePlans: [{ ...validDivorcePlan, occurred_at: "2026-10-16 20:30" }] })), false);
});

test("rejects divorce plan with empty content", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ divorcePlans: [{ ...validDivorcePlan, content: " " }] })), false);
});

test("rejects divorce plan with invalid archived_at", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ divorcePlans: [{ ...validDivorcePlan, archived_at: false }] })), false);
});

test("accepts a valid kindness record", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ kindnessRecords: [validKindnessRecord] })), true);
});

test("rejects todos payload without kindness records", () => {
  const payload = makeTodosPayload();
  delete payload.kindnessRecords;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects kindness record with empty title or content", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ kindnessRecords: [{ ...validKindnessRecord, title: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ kindnessRecords: [{ ...validKindnessRecord, content: " " }] })), false);
});

test("rejects kindness record with invalid occurred_at or created_at", () => {
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ kindnessRecords: [{ ...validKindnessRecord, occurred_at: "2026-10-20 09:30" }] })),
    false,
  );
  assert.equal(
    isValidTodosPayload(makeTodosPayload({ kindnessRecords: [{ ...validKindnessRecord, created_at: "not-a-date" }] })),
    false,
  );
});

test("accepts a valid study growth record", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [validStudyGrowthRecord] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, type: "mental_model" }] })), true);
});

test("rejects todos payload without study growth records", () => {
  const payload = makeTodosPayload();
  delete payload.studyGrowthRecords;
  assert.equal(isValidTodosPayload(payload), false);
});

test("rejects invalid study growth fields", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, type: "other" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, title: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, title_size: 24 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, title_size: undefined }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, content: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, content_markdown: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, content_markdown: null }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, source: null }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ studyGrowthRecords: [{ ...validStudyGrowthRecord, updated_at: "invalid" }] })), false);
});

test("accepts valid personal management records", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({
    skincareProducts: [validSkincareProduct],
    rewardRules: [validRewardRule, validTieredRewardRule, { ...validTieredRewardRule, id: "reward-rule-weekly", sequence: 3, period: "weekly" }, { ...validTieredRewardRule, id: "reward-rule-legacy", sequence: null, period: null }],
    rewardClaims: [validRewardClaim, { ...validRewardClaim, id: "reward-claim-weekly", rule_id: "reward-rule-weekly", tier_name: "读书20分钟", period: "weekly", reward_date: "2026-10-26" }],
  })), true);
});

test("rejects missing personal management arrays", () => {
  for (const field of ["skincareCategories", "skincareProducts", "rewardRules", "rewardClaims"]) {
    const payload = makeTodosPayload();
    delete payload[field];
    assert.equal(isValidTodosPayload(payload), false);
  }
});

test("rejects invalid skincare products", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareProducts: [{ ...validSkincareProduct, name: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareProducts: [{ ...validSkincareProduct, category: "unknown" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareProducts: [{ ...validSkincareProduct, created_at: "invalid" }] })), false);
});

test("validates managed skincare categories and allows products without a type", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareCategories: ["卸妆", "眼霜"], skincareProducts: [{ ...validSkincareProduct, category: "卸妆" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareProducts: [{ ...validSkincareProduct, category: "" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareCategories: ["卸妆", "卸妆"] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ skincareCategories: [" 卸妆"] })), false);
  const missing = makeTodosPayload();
  delete missing.skincareCategories;
  assert.equal(isValidTodosPayload(missing), false);
});

test("rejects invalid reward rules and claims", () => {
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, amount_cents: 0 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, amount_cents: 1.5 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, mode: "unknown" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, period: "weekly" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, period: undefined }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, period: "instant", requires_content: true }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, requires_content: true }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, requires_content: "yes" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validTieredRewardRule, period: "monthly" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validTieredRewardRule, period: "instant" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, tiers: [{ name: "错误档位", amount_cents: 100 }] }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validTieredRewardRule, amount_cents: 100 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validTieredRewardRule, tiers: [validTieredRewardRule.tiers[0]] }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validTieredRewardRule, tiers: [...validTieredRewardRule.tiers].reverse() }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({
    rewardRules: [{ ...validTieredRewardRule, tiers: [{ name: " ", amount_cents: 100 }, validTieredRewardRule.tiers[1]] }],
  })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, active: "yes" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sort_order: undefined }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sort_order: 0 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sort_order: 1.5 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sequence: 0 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sequence: 1.5 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sequence: "1" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardRules: [{ ...validRewardRule, sequence: 1 }, { ...validTieredRewardRule, sequence: 1 }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, rule_name: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, tier_name: " " }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, period: undefined }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, period: "monthly" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, period: "instant", content_title: "文章标题", content: "整理一篇文章" }] })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, content_title: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, content: false }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, period: "weekly" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, reward_date: undefined }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, reward_date: "2026-10" }] })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ rewardClaims: [{ ...validRewardClaim, claimed_at: "2026-10-27" }] })), false);
});

test("validates prefs payload", () => {
  assert.equal(
    isValidPrefsPayload({
      theme: "light",
      backgroundTheme: "mint",
      frequentViews: ["daily", "reward"],
      tags: [{ id: 0, name: "未分类", tone: "neutral" }],
      defaultTasks: [{ text: "喝水", tag: 1, priority: "medium" }],
      deliveryPlatforms: ["淘宝", "京东"],
    }),
    true,
  );
});

test("validates wake-up task options and their completion state", () => {
  const pendingWakeUp = { ...validTodo, task_type: "wake_up", wake_up_option: null };
  const completedWakeUp = {
    ...pendingWakeUp,
    status: 0,
    wake_up_option: "before_0710",
    done_at: "2026-11-05T07:00:00.000Z",
  };

  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-11-05": [pendingWakeUp, completedWakeUp] } })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-11-05": [{ ...completedWakeUp, wake_up_option: "after_0730" }] } })), true);
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-11-05": [{ ...pendingWakeUp, status: 0 }] } })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-11-05": [{ ...completedWakeUp, wake_up_option: "before_0800" }] } })), false);
  assert.equal(isValidTodosPayload(makeTodosPayload({ todos: { "2026-11-05": [{ ...validTodo, wake_up_option: null }] } })), false);
});

test("validates the wake-up marker on default tasks", () => {
  const basePrefs = {
    theme: "light",
    backgroundTheme: "default",
    frequentViews: [],
    tags: [{ id: 0, name: "未分类", tone: "neutral" }],
    deliveryPlatforms: ["淘宝"],
  };
  assert.equal(isValidPrefsPayload({ ...basePrefs, defaultTasks: [{ text: "起床", tag: 1, priority: "medium", task_type: "wake_up" }] }), true);
  assert.equal(isValidPrefsPayload({ ...basePrefs, defaultTasks: [{ text: "起床", tag: 1, priority: "medium", task_type: "other" }] }), false);
});

test("rejects invalid prefs theme", () => {
  assert.equal(
    isValidPrefsPayload({
      theme: "blue",
      backgroundTheme: "default",
      frequentViews: [],
      tags: [{ id: 0, name: "未分类", tone: "neutral" }],
      defaultTasks: [{ text: "喝水", tag: 1, priority: "medium" }],
      deliveryPlatforms: ["淘宝"],
    }),
    false,
  );
});

test("rejects prefs without delivery platforms", () => {
  assert.equal(
    isValidPrefsPayload({
      theme: "light",
      backgroundTheme: "default",
      frequentViews: [],
      tags: [{ id: 0, name: "未分类", tone: "neutral" }],
      defaultTasks: [{ text: "喝水", tag: 1, priority: "medium" }],
    }),
    false,
  );
});

test("rejects prefs with empty delivery platform", () => {
  assert.equal(
    isValidPrefsPayload({
      theme: "light",
      backgroundTheme: "default",
      frequentViews: [],
      tags: [{ id: 0, name: "未分类", tone: "neutral" }],
      defaultTasks: [{ text: "喝水", tag: 1, priority: "medium" }],
      deliveryPlatforms: ["淘宝", " "],
    }),
    false,
  );
});

test("rejects missing or invalid background theme preferences", () => {
  const basePrefs = {
    theme: "light",
    frequentViews: [],
    tags: [{ id: 0, name: "未分类", tone: "neutral" }],
    defaultTasks: [{ text: "喝水", tag: 1, priority: "medium" }],
    deliveryPlatforms: ["淘宝"],
  };
  assert.equal(isValidPrefsPayload({ ...basePrefs, backgroundTheme: "lavender" }), true);
  assert.equal(isValidPrefsPayload({ ...basePrefs, backgroundTheme: "rainbow" }), false);
  assert.equal(isValidPrefsPayload(basePrefs), false);
});

test("rejects invalid frequent view preferences", () => {
  const basePrefs = {
    theme: "light",
    backgroundTheme: "default",
    tags: [{ id: 0, name: "未分类", tone: "neutral" }],
    defaultTasks: [{ text: "喝水", tag: 1, priority: "medium" }],
    deliveryPlatforms: ["淘宝"],
  };
  assert.equal(isValidPrefsPayload({ ...basePrefs, frequentViews: ["daily", "reward"] }), true);
  assert.equal(isValidPrefsPayload({ ...basePrefs, frequentViews: ["daily", 1] }), false);
  assert.equal(isValidPrefsPayload(basePrefs), false);
});
