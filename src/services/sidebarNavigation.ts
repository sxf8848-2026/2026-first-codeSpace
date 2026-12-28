export type SidebarIconName =
  | "dashboard"
  | "habits"
  | "calendar"
  | "annualPlan"
  | "delivery"
  | "inspiration"
  | "video"
  | "reading"
  | "learning"
  | "experience"
  | "kindness"
  | "studyGrowth"
  | "marriagePrinciples"
  | "skincare"
  | "reward"
  | "aiPrelearning"
  | "aiLearning"
  | "aiAnimeDrama"
  | "learnedContents"
  | "onlineExperiences"
  | "wardrobe"
  | "pastMemories"
  | "lifeExperience"
  | "reflection"
  | "organizedContents"
  | "divorcePlan";

export type SidebarCountKey = "dashboardCount" | "dailyCount" | "monthlyCount" | "deliveryCount";

type SidebarGroup = {
  label: string;
  items: Array<{
    view: string;
    label: string;
    icon: SidebarIconName;
    count?: SidebarCountKey;
  }>;
};

export const SIDEBAR_PRIMARY_ITEM = {
  view: "dashboard",
  label: "总控台",
  icon: "dashboard",
  count: "dashboardCount",
} as const;

export const SIDEBAR_GROUPS = [
  {
    label: "日常计划",
    items: [
      { view: "habits", label: "习惯打卡", icon: "habits" },
      { view: "daily", label: "每日待办", icon: "calendar", count: "dailyCount" },
      { view: "monthly", label: "每月待办", icon: "calendar", count: "monthlyCount" },
      { view: "annualPlan", label: "年度计划", icon: "annualPlan" },
      { view: "delivery", label: "快递管理", icon: "delivery", count: "deliveryCount" },
    ],
  },
  {
    label: "个人管理",
    items: [
      { view: "skincare", label: "个人护肤", icon: "skincare" },
      { view: "reward", label: "个人奖励", icon: "reward" },
      { view: "aiPrelearning", label: "AI预学习", icon: "aiPrelearning" },
      { view: "aiLearning", label: "AI学习", icon: "aiLearning" },
      { view: "aiAnimeDramas", label: "AI漫剧", icon: "aiAnimeDrama" },
      { view: "learnedContents", label: "个人已学习", icon: "learnedContents" },
      { view: "onlineExperiences", label: "网友经验", icon: "onlineExperiences" },
      { view: "wardrobe", label: "个人衣柜", icon: "wardrobe" },
      { view: "pastMemories", label: "往日时光", icon: "pastMemories" },
    ],
  },
  {
    label: "阅读灵感",
    items: [
      { view: "inspiration", label: "灵感记录", icon: "inspiration" },
      { view: "videoInspiration", label: "视频灵感", icon: "video" },
      { view: "videoNotes", label: "刷视频随记", icon: "video" },
      { view: "dailyReading", label: "每日必读文案", icon: "reading" },
      { view: "books", label: "书籍整理", icon: "reading" },
    ],
  },
  {
    label: "成长经验",
    items: [
      { view: "metaLearning", label: "元学习力", icon: "learning" },
      { view: "workExperience", label: "工作经验", icon: "experience" },
      { view: "kindnessRecords", label: "善意足迹", icon: "kindness" },
      { view: "studyGrowth", label: "学会当学霸", icon: "studyGrowth" },
      { view: "marriagePrinciples", label: "婚姻经营", icon: "marriagePrinciples" },
    ],
  },
  {
    label: "私人复盘",
    items: [
      { view: "argumentReflection", label: "吵架整理", icon: "reflection" },
      { view: "organizedContents", label: "已整理文章&视频", icon: "organizedContents" },
      { view: "lifeExperience", label: "人生经验", icon: "lifeExperience" },
      { view: "divorcePlan", label: "Divorce Plan", icon: "divorcePlan" },
    ],
  },
] as const satisfies readonly SidebarGroup[];

export type SidebarGroupLabel = (typeof SIDEBAR_GROUPS)[number]["label"];
export type AppView = typeof SIDEBAR_PRIMARY_ITEM.view | (typeof SIDEBAR_GROUPS)[number]["items"][number]["view"];
export type SidebarNavigationItem = {
  view: AppView;
  label: string;
  icon: SidebarIconName;
  count?: SidebarCountKey;
};

const sidebarNavigationItems: SidebarNavigationItem[] = SIDEBAR_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item })));
const frequentViewSet = new Set<string>(sidebarNavigationItems.map((item) => item.view));

export function getSidebarGroupLabel(view: AppView): SidebarGroupLabel | null {
  return SIDEBAR_GROUPS.find((group) => group.items.some((item) => item.view === view))?.label ?? null;
}

export function getSidebarNavigationItem(view: AppView): SidebarNavigationItem | undefined {
  return sidebarNavigationItems.find((item) => item.view === view);
}

export function normalizeFrequentViews(raw: unknown): AppView[] {
  if (!Array.isArray(raw)) return [];
  const views: AppView[] = [];
  for (const value of raw) {
    if (typeof value !== "string" || !frequentViewSet.has(value) || views.includes(value as AppView)) continue;
    views.push(value as AppView);
  }
  return views;
}

export function toggleFrequentView(views: AppView[], view: AppView): AppView[] {
  const normalized = normalizeFrequentViews(views);
  if (!frequentViewSet.has(view)) return normalized;
  return normalized.includes(view) ? normalized.filter((item) => item !== view) : [view, ...normalized];
}
