import { type DragEvent, type FormEvent, useEffect, useMemo, useState } from "react";
import {
  AwesomePanel,
  ArgumentReflectionPanel,
  DivorcePlanPanel,
  AppView,
  BooksPanel,
  DailyCategoryPanel,
  DashboardPanel,
  DailyReadingPanel,
  HabitPanel,
  InspirationPanel,
  KindnessRecordsPanel,
  OrganizedContentsPanel,
  StudyGrowthPanel,
  SkincarePanel,
  RewardPanel,
  AiLearningPanel,
  AiPrelearningPanel,
  AiAnimeDramaPanel,
  LearnedContentsPanel,
  OnlineExperiencePanel,
  type OnlineExperienceDraft,
  WardrobePanel,
  PastMemoriesPanel,
  type PastMemoryDraft,
  LifeExperiencesPanel,
  type LifeExperienceDraft,
  AnnualPlanPanel,
  type AnnualPlanDraft,
  LoadingScreen,
  MetaLearningPanel,
  MonthlyPanel,
  Sidebar,
  SummaryBand,
  TaskComposer,
  TaskToolbar,
  VideoInspirationPanel,
  VideoNotesPanel,
  WorkExperiencePanel,
  MarriagePrinciplesPanel,
  type MarriagePrincipleDraft,
  DeliveryPanel,
  WeeklyPanel,
  BackgroundThemePicker,
  WorkspaceHeader,
} from "./components/AppSections";
import { EditDialog, HistoryDialog, SettingsDialog } from "./components/dialogs";
import { TaskRow } from "./components/TaskRow";
import { DATA_VERSION } from "./constants";
import { addDays, dateKey, formatWeekRange, fromDateKey, fromMonthKey, monthKey, nowStamp, weekKey } from "./date";
import { useDataHistory } from "./hooks/useDataHistory";
import { getAuthSession, loginWithPassword, logout } from "./services/auth";
import {
  applyDefaultTasks,
  applyAutoCarryOverForDay,
  carryOverUnfinishedTasks,
  createAwesomeRecord,
  createHabit,
  createDailyReading,
  createArgumentReflection,
  createDivorcePlan,
  createBook,
  createKindnessRecord,
  createStudyGrowthRecord,
  createSkincareProduct,
  createRewardRule,
  createPendingOrganizedContent,
  createLearnedContent,
  createAiLearnedContent,
  createAiPrelearningRecord,
  createAiAnimeDrama,
  createOnlineExperience,
  createWardrobeItem,
  createPastMemory,
  createLifeExperience,
  createAnnualPlan,
  createInspiration,
  createMetaLearningAbility,
  createMonthlyTask,
  createTask,
  createVideoInspiration,
  createVideoNote,
  createDelivery,
  createWeeklyTask,
  createWorkExperience,
  createMarriagePrinciple,
  loadDataFromProject,
  loadPrefs,
  loadPrefsFromProject,
  saveDataToProject,
  savePrefsToProject,
  seedToday,
} from "./services/storage";
import { getHabitCompletion, getHabitViews, isWakeUpHabitAutoManaged, setHabitCheckForDay, syncWakeUpHabitCheck, toggleHabitCheckForDay } from "./services/habits";
import { getDailyHistoryEntries, getMonthlyHistoryEntries } from "./services/history";
import { getVisibleInspirations } from "./services/inspirations";
import {
  getVisibleDailyReadings,
  reorderDailyReadings,
} from "./services/dailyReadings";
import { getVisibleMetaLearningAbilities, MetaLearningMasteryFilter } from "./services/metaLearning";
import {
  getVideoInspirationChannels,
  getVisibleVideoInspirations,
  VideoInspirationChannelFilter,
} from "./services/videoInspirations";
import { getVisibleVideoNotes } from "./services/videoNotes";
import { getVisibleWorkExperiences, getWorkExperienceMonths, WorkExperienceMonthFilter } from "./services/workExperiences";
import { getMarriagePrincipleCategories, getVisibleMarriagePrinciples, MarriagePrincipleCategoryFilter } from "./services/marriagePrinciples";
import { getVisibleArgumentReflections } from "./services/argumentReflections";
import { getVisibleDivorcePlans } from "./services/divorcePlans";
import { BookStatusFilter, getVisibleBooks } from "./services/books";
import { getVisibleKindnessRecords } from "./services/kindnessRecords";
import { getVisibleOrganizedContents, ORGANIZED_CONTENT_REWARD_RULE_NAME } from "./services/organizedContents";
import { getVisibleStudyGrowthRecords, updateStudyGrowthRecord } from "./services/studyGrowthRecords";
import { studyGrowthMarkdownToPlainText } from "./services/studyGrowthMarkdown";
import {
  getVisibleSkincareProducts,
  moveSkincareCategory,
  normalizeSkincareCategoryName,
  sameSkincareCategory,
  SkincareCategoryFilter,
} from "./services/skincareProducts";
import {
  applyRewardClaim,
  canClaimReward,
  getEffectiveRewardPeriod,
  getRewardClaimMonths,
  getRewardExpenseTotalCents,
  getRewardPeriodKey,
  getRewardRulePagination,
  getRewardTotals,
  getVisibleRewardClaims,
  getVisibleRewardExpenses,
  getVisibleRewardRules,
  isRewardBackfillDateAllowed,
  isWeeklyRewardBackfillAllowed,
  prependRewardRule,
  reorderRewardRules,
  RewardRuleStatusFilter,
  toggleRewardRuleStatus,
} from "./services/rewards";
import { toggleFrequentView } from "./services/sidebarNavigation";
import { findDeliveryBySequence, getArchivedDeliveries, getDeliveryStatusColumns } from "./services/deliveries";
import {
  getLearnedContentMonths,
  getLearnedContentStats,
  getVisibleLearnedContents,
  LearnedContentMonthFilter,
  LearnedContentTypeFilter,
} from "./services/learnedContents";
import {
  AiLearningDirectionFilter,
  getAiLearnedContentMonths,
  getAiLearnedContentStats,
  getVisibleAiLearnedContents,
} from "./services/aiLearnedContents";
import {
  AiPrelearningPriorityFilter,
  AiPrelearningStatusFilter,
  AiPrelearningTypeFilter,
  getAiPrelearningStats,
  getVisibleAiPrelearningRecords,
} from "./services/aiPrelearning";
import {
  getAiAnimeDramaGenres,
  getVisibleAiAnimeDramas,
  type AiAnimeDramaGenreFilter,
  type AiAnimeDramaRatingFilter,
} from "./services/aiAnimeDramas";
import {
  getOnlineExperienceCategories,
  getOnlineExperienceSources,
  getOnlineExperienceStats,
  getVisibleOnlineExperiences,
  type OnlineExperienceFilter,
} from "./services/onlineExperiences";
import {
  getPastMemoryGroups,
  getPastMemoryStages,
  type PastMemoryStageFilter,
} from "./services/pastMemories";
import { getLifeExperienceGroups } from "./services/lifeExperiences";
import {
  getAnnualPlanCategories,
  getAnnualPlanStats,
  getVisibleAnnualPlans,
  findAnnualPlanBySequence,
  type AnnualPlanDifficultyFilter,
  type AnnualPlanStatusFilter,
} from "./services/annualPlans";
import { getActiveWardrobeItems, getArchivedWardrobeItems, getWardrobeCategories, getWardrobeMonths, WardrobeCategoryFilter, WardrobeMonthFilter } from "./services/wardrobeItems";
import {
  canReorderDailyTasks,
  moveDailyTaskBeforeWithinStatus,
  moveDailyTaskWithinStatus,
  setWakeUpOption,
  sortDailyTasksByStatus,
} from "./services/dailyTasks";
import {
  Filters,
  AppPrefs,
  DefaultTask,
  MonthlyTask,
  STATUS_DONE,
  STATUS_IN_PROGRESS,
  STATUS_TODO,
  StatusFilter,
  TagFilter,
  TagId,
  TaskDraft,
  TaskStatus,
  TodoData,
  TodoTag,
  TodoTask,
  VideoInspirationRecord,
  VideoNoteRecord,
  DeliveryRecord,
  DeliveryStatus,
  WeeklyTask,
  AwesomeRecord,
  Habit,
  InspirationRecord,
  MetaLearningAbility,
  MetaLearningMastery,
  WorkExperienceRecord,
  MarriagePrincipleRecord,
  DailyReadingRecord,
  ArgumentReflectionRecord,
  DivorcePlanRecord,
  BookRecord,
  KindnessRecord,
  StudyGrowthRecord,
  StudyGrowthTitleSize,
  StudyGrowthType,
  SkincareCategory,
  SkincareProductRecord,
  RewardRuleRecord,
  RewardRuleMode,
  RewardRulePeriod,
  RewardClaimRecord,
  RewardTier,
  OrganizedContentType,
  PendingOrganizedContentRecord,
  LearnedContentRecord,
  LearnedContentType,
  AiLearningDirection,
  AiLearningRecord,
  AiPrelearningRecord,
  AiPrelearningType,
  AiAnimeDramaRecord,
  AiAnimeDramaRating,
  OnlineExperienceRecord,
  WardrobeItemRecord,
  PastMemoryRecord,
  LifeExperienceRecord,
  AnnualPlanRecord,
  WakeUpOption,
} from "./types";

const blankDraft: TaskDraft = {
  text: "",
  status: STATUS_TODO,
  tag: 0,
  priority: "medium",
  is_must_do: false,
  description: "",
};

type ProjectSaveStatus = {
  state: "idle" | "saved" | "fallback";
  message: string;
};

type EditingTaskState = {
  day: string;
  task: TodoTask;
};

type BookDraft = {
  title: string;
  author: string;
  note: string;
  status: BookRecord["status"];
};

const blankBookDraft: BookDraft = { title: "", author: "", note: "", status: "want_to_read" };

type VideoInspirationDraft = {
  channel: string;
  title: string;
  content: string;
  url: string;
};

const blankVideoInspirationDraft: VideoInspirationDraft = {
  channel: "",
  title: "",
  content: "",
  url: "",
};

type VideoNoteDraft = {
  title: string;
  quote: string;
  reflection: string;
  source: string;
  url: string;
};

const blankVideoNoteDraft: VideoNoteDraft = {
  title: "",
  quote: "",
  reflection: "",
  source: "",
  url: "",
};

type HabitDraft = {
  name: string;
  note: string;
};

const blankHabitDraft: HabitDraft = {
  name: "",
  note: "",
};

type MetaLearningDraft = {
  name: string;
  summary: string;
  usage: string;
  mastery: MetaLearningMastery;
};

const blankMetaLearningDraft: MetaLearningDraft = {
  name: "",
  summary: "",
  usage: "",
  mastery: "learning",
};

type ArgumentReflectionDraft = {
  topic: string;
  occurred_at: string;
  content: string;
};

type DivorcePlanDraft = {
  title: string;
  occurred_at: string;
  content: string;
};

const blankMarriagePrincipleDraft: MarriagePrincipleDraft = { category: "", title: "", content: "" };

type KindnessDraft = {
  title: string;
  occurred_at: string;
  content: string;
};

type StudyGrowthDraft = {
  title: string;
  title_size: StudyGrowthTitleSize;
  content: string;
  content_markdown: string;
  source: string;
};

type StudyGrowthEditDraft = StudyGrowthDraft & {
  type: StudyGrowthType;
};

const blankStudyGrowthDraft: StudyGrowthDraft = { title: "", title_size: 22, content: "", content_markdown: "", source: "" };
const blankStudyGrowthEditDraft: StudyGrowthEditDraft = { ...blankStudyGrowthDraft, type: "method" };

type SkincareDraft = { name: string; brand: string; category: SkincareCategory; description: string };
type RewardTierDraft = { name: string; amount: string };
type RewardRuleDraft = { sequence: string; name: string; mode: RewardRuleMode; period: RewardRulePeriod; amount: string; tiers: RewardTierDraft[]; requires_content: boolean; description: string };
type RewardExpenseDraft = { purpose: string; amount: string; consumed_on: string; note: string };
type OrganizedContentDraft = { title: string; content: string; source_url: string };
type PendingOrganizedContentDraft = { title: string; content_type: OrganizedContentType; source_url: string };
type LearnedContentDraft = { type: LearnedContentType; title: string; completed_on: string; source: string; url: string; takeaway: string };
type AiLearningDraft = LearnedContentDraft & { direction: AiLearningDirection };
type AiPrelearningDraft = { type: AiPrelearningType; direction: AiLearningDirection; priority: "high" | "medium" | "low"; title: string; source: string; url: string; note: string };
type AiAnimeDramaDraft = {
  sequence: string;
  rating: AiAnimeDramaRating | "";
  title: string;
  genre: string;
  watched_on: string;
  source: string;
  url: string;
  recommendation: string;
};
type WardrobeDraft = { name: string; category: string; purchased_on: string; price: string; source: string; note: string };

const blankOnlineExperienceDraft: OnlineExperienceDraft = { title: "", content: "", scenario: "", source: "", url: "", category: "" };
const blankPastMemoryDraft: PastMemoryDraft = { title: "", content: "", life_stage: "" };
const blankLifeExperienceDraft: LifeExperienceDraft = { title: "", content: "", experienced_on: dateKey(new Date()) };
const blankAnnualPlanDraft: AnnualPlanDraft = { sequence: "", title: "", category: "", difficulty: "", description: "", progress: "0" };

const blankSkincareDraft: SkincareDraft = { name: "", brand: "", category: "", description: "" };
const blankOrganizedContentDraft: OrganizedContentDraft = { title: "", content: "", source_url: "" };
const blankPendingOrganizedContentDraft: PendingOrganizedContentDraft = { title: "", content_type: "article", source_url: "" };

function createBlankRewardRuleDraft(): RewardRuleDraft {
  return { sequence: "", name: "", mode: "fixed", period: "daily", amount: "", tiers: [{ name: "", amount: "" }, { name: "", amount: "" }], requires_content: false, description: "" };
}

function createBlankRewardExpenseDraft(day = dateKey(new Date())): RewardExpenseDraft {
  return { purpose: "", amount: "", consumed_on: day, note: "" };
}

function createBlankLearnedContentDraft(): LearnedContentDraft {
  return { type: "article", title: "", completed_on: dateKey(new Date()), source: "", url: "", takeaway: "" };
}

function createBlankAiLearningDraft(): AiLearningDraft {
  return { ...createBlankLearnedContentDraft(), direction: "llm" };
}

function createBlankAiPrelearningDraft(): AiPrelearningDraft {
  return { type: "video", direction: "llm", priority: "medium", title: "", source: "", url: "", note: "" };
}

function createBlankAiAnimeDramaDraft(): AiAnimeDramaDraft {
  return { sequence: "", rating: "", title: "", genre: "", watched_on: "", source: "", url: "", recommendation: "" };
}

function createBlankWardrobeDraft(): WardrobeDraft {
  return { name: "", category: "", purchased_on: dateKey(new Date()), price: "", source: "", note: "" };
}

function createBlankArgumentReflectionDraft(): ArgumentReflectionDraft {
  return {
    topic: "",
    occurred_at: toLocalDateTime(new Date()),
    content: "",
  };
}

function createBlankDivorcePlanDraft(): DivorcePlanDraft {
  return {
    title: "",
    occurred_at: toLocalDateTime(new Date()),
    content: "",
  };
}

function createBlankKindnessDraft(): KindnessDraft {
  return {
    title: "",
    occurred_at: toLocalDateTime(new Date()),
    content: "",
  };
}

export function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authenticationRequired, setAuthenticationRequired] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [data, setData] = useState<TodoData | null>(null);
  const [prefs, setPrefs] = useState<AppPrefs>(() => loadPrefs());
  const [storageReady, setStorageReady] = useState(false);
  const [projectSaveStatus, setProjectSaveStatus] = useState<ProjectSaveStatus>({
    state: "idle",
    message: "正在连接项目文件存储",
  });
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [habitDate, setHabitDate] = useState(() => new Date());
  const [activeView, setActiveView] = useState<AppView>("dashboard");
  const [draft, setDraft] = useState<TaskDraft>(blankDraft);
  const [filters, setFilters] = useState<Filters>({
    status: "all",
    priority: "all",
    tag: -1,
    query: "",
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);
  const [weeklyDraft, setWeeklyDraft] = useState("");
  const [editingWeeklyTaskId, setEditingWeeklyTaskId] = useState<string | null>(null);
  const [weeklyEditText, setWeeklyEditText] = useState("");
  const [awesomeDraft, setAwesomeDraft] = useState("");
  const [editingAwesomeRecordId, setEditingAwesomeRecordId] = useState<string | null>(null);
  const [awesomeEditText, setAwesomeEditText] = useState("");
  const [monthlyDraft, setMonthlyDraft] = useState({ text: "", description: "" });
  const [editingMonthlyTaskId, setEditingMonthlyTaskId] = useState<string | null>(null);
  const [monthlyEditDraft, setMonthlyEditDraft] = useState({ text: "", description: "" });
  const [deliveryDraft, setDeliveryDraft] = useState({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
  const [deliveryQuery, setDeliveryQuery] = useState("");
  const [deliveryTab, setDeliveryTab] = useState<"current" | "archived">("current");
  const [editingDeliveryId, setEditingDeliveryId] = useState<string | null>(null);
  const [deliveryEditDraft, setDeliveryEditDraft] = useState({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
  const [habitDraft, setHabitDraft] = useState<HabitDraft>(blankHabitDraft);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [habitEditDraft, setHabitEditDraft] = useState<HabitDraft>(blankHabitDraft);
  const [inspirationDraft, setInspirationDraft] = useState({ title: "", body: "" });
  const [inspirationQuery, setInspirationQuery] = useState("");
  const [editingInspirationId, setEditingInspirationId] = useState<string | null>(null);
  const [inspirationEditDraft, setInspirationEditDraft] = useState({ title: "", body: "" });
  const [dailyReadingDraft, setDailyReadingDraft] = useState({ title: "", body: "", source: "" });
  const [dailyReadingQuery, setDailyReadingQuery] = useState("");
  const [editingDailyReadingId, setEditingDailyReadingId] = useState<string | null>(null);
  const [dailyReadingEditDraft, setDailyReadingEditDraft] = useState({ title: "", body: "", source: "", sortOrder: "" });
  const [argumentReflectionDraft, setArgumentReflectionDraft] = useState<ArgumentReflectionDraft>(createBlankArgumentReflectionDraft);
  const [argumentReflectionQuery, setArgumentReflectionQuery] = useState("");
  const [editingArgumentReflectionId, setEditingArgumentReflectionId] = useState<string | null>(null);
  const [argumentReflectionEditDraft, setArgumentReflectionEditDraft] = useState<ArgumentReflectionDraft>(createBlankArgumentReflectionDraft);
  const [divorcePlanDraft, setDivorcePlanDraft] = useState<DivorcePlanDraft>(createBlankDivorcePlanDraft);
  const [divorcePlanQuery, setDivorcePlanQuery] = useState("");
  const [editingDivorcePlanId, setEditingDivorcePlanId] = useState<string | null>(null);
  const [divorcePlanEditDraft, setDivorcePlanEditDraft] = useState<DivorcePlanDraft>(createBlankDivorcePlanDraft);
  const [bookDraft, setBookDraft] = useState<BookDraft>(blankBookDraft);
  const [bookQuery, setBookQuery] = useState("");
  const [bookStatusFilter, setBookStatusFilter] = useState<BookStatusFilter>("all");
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [bookEditDraft, setBookEditDraft] = useState<BookDraft>(blankBookDraft);
  const [kindnessDraft, setKindnessDraft] = useState<KindnessDraft>(createBlankKindnessDraft);
  const [kindnessQuery, setKindnessQuery] = useState("");
  const [kindnessStartDate, setKindnessStartDate] = useState("");
  const [kindnessEndDate, setKindnessEndDate] = useState("");
  const [editingKindnessId, setEditingKindnessId] = useState<string | null>(null);
  const [kindnessEditDraft, setKindnessEditDraft] = useState<KindnessDraft>(createBlankKindnessDraft);
  const [studyGrowthType, setStudyGrowthType] = useState<StudyGrowthType>("method");
  const [studyGrowthDraft, setStudyGrowthDraft] = useState<StudyGrowthDraft>(blankStudyGrowthDraft);
  const [studyGrowthQuery, setStudyGrowthQuery] = useState("");
  const [editingStudyGrowthId, setEditingStudyGrowthId] = useState<string | null>(null);
  const [studyGrowthEditDraft, setStudyGrowthEditDraft] = useState<StudyGrowthEditDraft>(blankStudyGrowthEditDraft);
  const [skincareDraft, setSkincareDraft] = useState<SkincareDraft>(blankSkincareDraft);
  const [skincareQuery, setSkincareQuery] = useState("");
  const [skincareCategoryFilter, setSkincareCategoryFilter] = useState<SkincareCategoryFilter>("all");
  const [editingSkincareId, setEditingSkincareId] = useState<string | null>(null);
  const [skincareEditDraft, setSkincareEditDraft] = useState<SkincareDraft>(blankSkincareDraft);
  const [rewardRuleDraft, setRewardRuleDraft] = useState<RewardRuleDraft>(createBlankRewardRuleDraft);
  const [rewardRuleQuery, setRewardRuleQuery] = useState("");
  const [rewardRuleStatusFilter, setRewardRuleStatusFilter] = useState<RewardRuleStatusFilter>("active");
  const [rewardRulePage, setRewardRulePage] = useState(1);
  const [editingRewardRuleId, setEditingRewardRuleId] = useState<string | null>(null);
  const [rewardRuleEditDraft, setRewardRuleEditDraft] = useState<RewardRuleDraft>(createBlankRewardRuleDraft);
  const [rewardClaimQuery, setRewardClaimQuery] = useState("");
  const [rewardClaimMonthFilter, setRewardClaimMonthFilter] = useState("all");
  const [organizedContentQuery, setOrganizedContentQuery] = useState("");
  const [editingOrganizedContentId, setEditingOrganizedContentId] = useState<string | null>(null);
  const [organizedContentEditDraft, setOrganizedContentEditDraft] = useState<OrganizedContentDraft>(blankOrganizedContentDraft);
  const [pendingOrganizedContentDraft, setPendingOrganizedContentDraft] = useState<PendingOrganizedContentDraft>(blankPendingOrganizedContentDraft);
  const [editingPendingOrganizedContentId, setEditingPendingOrganizedContentId] = useState<string | null>(null);
  const [pendingOrganizedContentEditDraft, setPendingOrganizedContentEditDraft] = useState<PendingOrganizedContentDraft>(blankPendingOrganizedContentDraft);
  const [learnedContentDraft, setLearnedContentDraft] = useState<LearnedContentDraft>(createBlankLearnedContentDraft);
  const [learnedContentQuery, setLearnedContentQuery] = useState("");
  const [learnedContentTypeFilter, setLearnedContentTypeFilter] = useState<LearnedContentTypeFilter>("all");
  const [learnedContentMonthFilter, setLearnedContentMonthFilter] = useState<LearnedContentMonthFilter>("all");
  const [editingLearnedContentId, setEditingLearnedContentId] = useState<string | null>(null);
  const [learnedContentEditDraft, setLearnedContentEditDraft] = useState<LearnedContentDraft>(createBlankLearnedContentDraft);
  const [aiLearningDraft, setAiLearningDraft] = useState<AiLearningDraft>(createBlankAiLearningDraft);
  const [aiLearningQuery, setAiLearningQuery] = useState("");
  const [aiLearningTypeFilter, setAiLearningTypeFilter] = useState<LearnedContentTypeFilter>("all");
  const [aiLearningDirectionFilter, setAiLearningDirectionFilter] = useState<AiLearningDirectionFilter>("all");
  const [aiLearningMonthFilter, setAiLearningMonthFilter] = useState<LearnedContentMonthFilter>("all");
  const [editingAiLearningId, setEditingAiLearningId] = useState<string | null>(null);
  const [aiLearningEditDraft, setAiLearningEditDraft] = useState<AiLearningDraft>(createBlankAiLearningDraft);
  const [aiPrelearningDraft, setAiPrelearningDraft] = useState<AiPrelearningDraft>(createBlankAiPrelearningDraft);
  const [aiPrelearningQuery, setAiPrelearningQuery] = useState("");
  const [aiPrelearningTypeFilter, setAiPrelearningTypeFilter] = useState<AiPrelearningTypeFilter>("all");
  const [aiPrelearningDirectionFilter, setAiPrelearningDirectionFilter] = useState<"all" | AiLearningDirection>("all");
  const [aiPrelearningPriorityFilter, setAiPrelearningPriorityFilter] = useState<AiPrelearningPriorityFilter>("all");
  const [aiPrelearningStatusFilter, setAiPrelearningStatusFilter] = useState<AiPrelearningStatusFilter>("pending");
  const [editingAiPrelearningId, setEditingAiPrelearningId] = useState<string | null>(null);
  const [aiPrelearningEditDraft, setAiPrelearningEditDraft] = useState<AiPrelearningDraft>(createBlankAiPrelearningDraft);
  const [pendingAiPrelearningTransferId, setPendingAiPrelearningTransferId] = useState<string | null>(null);
  const [aiAnimeDramaDraft, setAiAnimeDramaDraft] = useState<AiAnimeDramaDraft>(createBlankAiAnimeDramaDraft);
  const [aiAnimeDramaQuery, setAiAnimeDramaQuery] = useState("");
  const [aiAnimeDramaGenreFilter, setAiAnimeDramaGenreFilter] = useState<AiAnimeDramaGenreFilter>("all");
  const [aiAnimeDramaRatingFilter, setAiAnimeDramaRatingFilter] = useState<AiAnimeDramaRatingFilter>("all");
  const [editingAiAnimeDramaId, setEditingAiAnimeDramaId] = useState<string | null>(null);
  const [aiAnimeDramaEditDraft, setAiAnimeDramaEditDraft] = useState<AiAnimeDramaDraft>(createBlankAiAnimeDramaDraft);
  const [onlineExperienceDraft, setOnlineExperienceDraft] = useState<OnlineExperienceDraft>(blankOnlineExperienceDraft);
  const [onlineExperienceQuery, setOnlineExperienceQuery] = useState("");
  const [onlineExperienceCategoryFilter, setOnlineExperienceCategoryFilter] = useState<OnlineExperienceFilter>("all");
  const [onlineExperienceSourceFilter, setOnlineExperienceSourceFilter] = useState<OnlineExperienceFilter>("all");
  const [editingOnlineExperienceId, setEditingOnlineExperienceId] = useState<string | null>(null);
  const [onlineExperienceEditDraft, setOnlineExperienceEditDraft] = useState<OnlineExperienceDraft>(blankOnlineExperienceDraft);
  const [wardrobeDraft, setWardrobeDraft] = useState<WardrobeDraft>(createBlankWardrobeDraft);
  const [wardrobeTab, setWardrobeTab] = useState<"current" | "archived">("current");
  const [wardrobeQuery, setWardrobeQuery] = useState("");
  const [wardrobeCategoryFilter, setWardrobeCategoryFilter] = useState<WardrobeCategoryFilter>("all");
  const [wardrobeMonthFilter, setWardrobeMonthFilter] = useState<WardrobeMonthFilter>("all");
  const [editingWardrobeItemId, setEditingWardrobeItemId] = useState<string | null>(null);
  const [wardrobeEditDraft, setWardrobeEditDraft] = useState<WardrobeDraft>(createBlankWardrobeDraft);
  const [pastMemoryDraft, setPastMemoryDraft] = useState<PastMemoryDraft>(blankPastMemoryDraft);
  const [pastMemoryQuery, setPastMemoryQuery] = useState("");
  const [pastMemoryStageFilter, setPastMemoryStageFilter] = useState<PastMemoryStageFilter>("all");
  const [editingPastMemoryId, setEditingPastMemoryId] = useState<string | null>(null);
  const [pastMemoryEditDraft, setPastMemoryEditDraft] = useState<PastMemoryDraft>(blankPastMemoryDraft);
  const [lifeExperienceDraft, setLifeExperienceDraft] = useState<LifeExperienceDraft>(blankLifeExperienceDraft);
  const [lifeExperienceQuery, setLifeExperienceQuery] = useState("");
  const [editingLifeExperienceId, setEditingLifeExperienceId] = useState<string | null>(null);
  const [lifeExperienceEditDraft, setLifeExperienceEditDraft] = useState<LifeExperienceDraft>(blankLifeExperienceDraft);
  const [annualPlanYear, setAnnualPlanYear] = useState(() => String(new Date().getFullYear()));
  const [annualPlanDraft, setAnnualPlanDraft] = useState<AnnualPlanDraft>(blankAnnualPlanDraft);
  const [annualPlanQuery, setAnnualPlanQuery] = useState("");
  const [annualPlanCategoryFilter, setAnnualPlanCategoryFilter] = useState("all");
  const [annualPlanDifficultyFilter, setAnnualPlanDifficultyFilter] = useState<AnnualPlanDifficultyFilter>("all");
  const [annualPlanStatusFilter, setAnnualPlanStatusFilter] = useState<AnnualPlanStatusFilter>("in_progress");
  const [editingAnnualPlanId, setEditingAnnualPlanId] = useState<string | null>(null);
  const [annualPlanEditDraft, setAnnualPlanEditDraft] = useState<AnnualPlanDraft>(blankAnnualPlanDraft);
  const [videoInspirationDraft, setVideoInspirationDraft] = useState<VideoInspirationDraft>(blankVideoInspirationDraft);
  const [videoInspirationQuery, setVideoInspirationQuery] = useState("");
  const [videoInspirationChannelFilter, setVideoInspirationChannelFilter] = useState<VideoInspirationChannelFilter>("all");
  const [editingVideoInspirationId, setEditingVideoInspirationId] = useState<string | null>(null);
  const [videoInspirationEditDraft, setVideoInspirationEditDraft] = useState<VideoInspirationDraft>(blankVideoInspirationDraft);
  const [videoNoteDraft, setVideoNoteDraft] = useState<VideoNoteDraft>(blankVideoNoteDraft);
  const [videoNoteQuery, setVideoNoteQuery] = useState("");
  const [editingVideoNoteId, setEditingVideoNoteId] = useState<string | null>(null);
  const [videoNoteEditDraft, setVideoNoteEditDraft] = useState<VideoNoteDraft>(blankVideoNoteDraft);
  const [metaLearningDraft, setMetaLearningDraft] = useState<MetaLearningDraft>(blankMetaLearningDraft);
  const [metaLearningQuery, setMetaLearningQuery] = useState("");
  const [metaLearningMasteryFilter, setMetaLearningMasteryFilter] = useState<MetaLearningMasteryFilter>("all");
  const [editingMetaLearningId, setEditingMetaLearningId] = useState<string | null>(null);
  const [metaLearningEditDraft, setMetaLearningEditDraft] = useState<MetaLearningDraft>(blankMetaLearningDraft);
  const [workExperienceDraft, setWorkExperienceDraft] = useState(() => ({ title: "", body: "", month: monthKey(new Date()) }));
  const [workExperienceQuery, setWorkExperienceQuery] = useState("");
  const [workExperienceMonthFilter, setWorkExperienceMonthFilter] = useState<WorkExperienceMonthFilter>("all");
  const [editingWorkExperienceId, setEditingWorkExperienceId] = useState<string | null>(null);
  const [workExperienceEditDraft, setWorkExperienceEditDraft] = useState(() => ({ title: "", body: "", month: monthKey(new Date()) }));
  const [marriagePrincipleDraft, setMarriagePrincipleDraft] = useState<MarriagePrincipleDraft>(blankMarriagePrincipleDraft);
  const [marriagePrincipleQuery, setMarriagePrincipleQuery] = useState("");
  const [marriagePrincipleCategoryFilter, setMarriagePrincipleCategoryFilter] = useState<MarriagePrincipleCategoryFilter>("all");
  const [editingMarriagePrincipleId, setEditingMarriagePrincipleId] = useState<string | null>(null);
  const [marriagePrincipleEditDraft, setMarriagePrincipleEditDraft] = useState<MarriagePrincipleDraft>(blankMarriagePrincipleDraft);
  const [editingTask, setEditingTask] = useState<EditingTaskState | null>(null);
  const [showDailyHistory, setShowDailyHistory] = useState(false);
  const [showMonthlyHistory, setShowMonthlyHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const dataHistory = useDataHistory();

  const theme = prefs.theme;
  const backgroundTheme = prefs.backgroundTheme;
  const tags = prefs.tags;
  const defaultTasks = prefs.defaultTasks;
  const deliveryPlatforms = prefs.deliveryPlatforms;
  const frequentViews = prefs.frequentViews;
  const currentDay = dateKey(currentDate);
  const currentWeek = weekKey(currentDate);
  const currentMonth = monthKey(currentDate);
  const todayDate = new Date();
  const todayDay = dateKey(todayDate);
  const habitDay = dateKey(habitDate);
  const todayMonth = monthKey(todayDate);
  const activeData = data ?? emptyData;
  const allTasks = activeData.todos[currentDay] ?? [];
  const todayTasks = activeData.todos[todayDay] ?? [];
  const weeklyTasks = activeData.weeklyTodos[currentWeek] ?? [];
  const awesomeRecords = activeData.awesomeRecords[currentDay] ?? [];
  const monthlyTasks = activeData.monthlyTodos[currentMonth] ?? [];
  const todayMonthlyTasks = activeData.monthlyTodos[todayMonth] ?? [];
  const allDeliveries = activeData.deliveries;
  const deliveryTasks = useMemo(() => allDeliveries.filter((delivery) => !delivery.archived_at), [allDeliveries]);
  const archivedDeliveries = useMemo(() => getArchivedDeliveries(allDeliveries, deliveryQuery), [allDeliveries, deliveryQuery]);
  const weekRange = formatWeekRange(currentDate);
  const visibleTasks = useMemo(
    () => sortDailyTasksByStatus(allTasks.filter((task) => matchesFilters(task, filters))),
    [allTasks, filters],
  );
  const deliveryStatusColumns = useMemo(
    () => getDeliveryStatusColumns(deliveryTasks, deliveryQuery),
    [deliveryTasks, deliveryQuery],
  );
  const doneCount = allTasks.filter((task) => task.status === STATUS_DONE).length;
  const progress = allTasks.length ? Math.round((doneCount / allTasks.length) * 100) : 0;
  const mustDoTotalCount = allTasks.filter((task) => task.is_must_do).length;
  const remainingMustDoCount = allTasks.filter((task) => task.is_must_do && task.status !== STATUS_DONE).length;
  const pendingDeliveryCount = deliveryTasks.filter((task) => task.status === "pending").length;
  const todayDoneCount = todayTasks.filter((task) => task.status === STATUS_DONE).length;
  const todayProgress = todayTasks.length ? Math.round((todayDoneCount / todayTasks.length) * 100) : 0;
  const todayInProgressCount = todayTasks.filter((task) => task.status === STATUS_IN_PROGRESS).length;
  const todayOpenMonthlyCount = todayMonthlyTasks.filter((task) => !task.done).length;
  const activeHabits = useMemo(() => activeData.habits.filter((habit) => !habit.archived_at), [activeData.habits]);
  const habitViews = useMemo(() => getHabitViews(activeData.habits, activeData.habitChecks, habitDay), [activeData.habits, activeData.habitChecks, habitDay]);
  const todayHabitCompletion = useMemo(
    () => getHabitCompletion(activeData.habits, activeData.habitChecks, todayDay),
    [activeData.habits, activeData.habitChecks, todayDay],
  );
  const canEditHabitDay = habitDay <= todayDay;
  const dashboardTasks = useMemo(
    () => todayTasks.filter((task) => task.status !== STATUS_DONE).slice(0, 6),
    [todayTasks],
  );
  const visibleInspirations = useMemo(
    () => getVisibleInspirations(activeData.inspirations, inspirationQuery),
    [activeData.inspirations, inspirationQuery],
  );
  const visibleDailyReadings = useMemo(
    () => getVisibleDailyReadings(activeData.dailyReadings, dailyReadingQuery),
    [activeData.dailyReadings, dailyReadingQuery],
  );
  const visibleArgumentReflections = useMemo(
    () => getVisibleArgumentReflections(activeData.argumentReflections, argumentReflectionQuery),
    [activeData.argumentReflections, argumentReflectionQuery],
  );
  const visibleDivorcePlans = useMemo(
    () => getVisibleDivorcePlans(activeData.divorcePlans, divorcePlanQuery),
    [activeData.divorcePlans, divorcePlanQuery],
  );
  const visibleBooks = useMemo(
    () => getVisibleBooks(activeData.books, bookQuery, bookStatusFilter),
    [activeData.books, bookQuery, bookStatusFilter],
  );
  const visibleKindnessRecords = useMemo(
    () => getVisibleKindnessRecords(activeData.kindnessRecords, kindnessQuery, kindnessStartDate, kindnessEndDate),
    [activeData.kindnessRecords, kindnessEndDate, kindnessQuery, kindnessStartDate],
  );
  const visibleStudyGrowthRecords = useMemo(
    () => getVisibleStudyGrowthRecords(activeData.studyGrowthRecords, studyGrowthType, studyGrowthQuery),
    [activeData.studyGrowthRecords, studyGrowthQuery, studyGrowthType],
  );
  const studyGrowthTypeCount = useMemo(
    () => activeData.studyGrowthRecords.filter((record) => record.type === studyGrowthType).length,
    [activeData.studyGrowthRecords, studyGrowthType],
  );
  const visibleSkincareProducts = useMemo(
    () => getVisibleSkincareProducts(activeData.skincareProducts, skincareQuery, skincareCategoryFilter),
    [activeData.skincareProducts, skincareCategoryFilter, skincareQuery],
  );
  const skincareCategories = activeData.skincareCategories;
  const visibleRewardRules = useMemo(
    () => getVisibleRewardRules(activeData.rewardRules, rewardRuleQuery, rewardRuleStatusFilter),
    [activeData.rewardRules, rewardRuleQuery, rewardRuleStatusFilter],
  );
  const rewardRulePagination = useMemo(
    () => getRewardRulePagination(visibleRewardRules, rewardRulePage),
    [rewardRulePage, visibleRewardRules],
  );
  useEffect(() => {
    if (rewardRulePage !== rewardRulePagination.page) setRewardRulePage(rewardRulePagination.page);
  }, [rewardRulePage, rewardRulePagination.page]);
  const visibleRewardClaims = useMemo(
    () => getVisibleRewardClaims(activeData.rewardClaims, rewardClaimQuery, rewardClaimMonthFilter),
    [activeData.rewardClaims, rewardClaimMonthFilter, rewardClaimQuery],
  );
  const visibleOrganizedContents = useMemo(
    () => getVisibleOrganizedContents(activeData.rewardClaims, organizedContentQuery),
    [activeData.rewardClaims, organizedContentQuery],
  );
  const visibleRewardExpenses = useMemo(
    () => getVisibleRewardExpenses(activeData.rewardExpenses),
    [activeData.rewardExpenses],
  );
  const rewardExpenseTotalCents = useMemo(
    () => getRewardExpenseTotalCents(activeData.rewardExpenses),
    [activeData.rewardExpenses],
  );
  const rewardClaimMonths = useMemo(() => getRewardClaimMonths(activeData.rewardClaims), [activeData.rewardClaims]);
  const rewardTotals = useMemo(() => getRewardTotals(activeData.rewardClaims, todayMonth), [activeData.rewardClaims, todayMonth]);
  const currentRewardClaims = useMemo(() => {
    const claims = new Map<string, RewardClaimRecord>();
    activeData.rewardRules.forEach((rule) => {
      if (getEffectiveRewardPeriod(rule) === "instant") return;
      const periodKey = getRewardPeriodKey(rule, todayDay);
      const claim = activeData.rewardClaims.find((item) => item.rule_id === rule.id && item.reward_date === periodKey);
      if (claim) claims.set(rule.id, claim);
    });
    return claims;
  }, [activeData.rewardClaims, activeData.rewardRules, todayDay]);
  const visibleLearnedContents = useMemo(
    () => getVisibleLearnedContents(activeData.learnedContents, learnedContentQuery, learnedContentTypeFilter, learnedContentMonthFilter),
    [activeData.learnedContents, learnedContentMonthFilter, learnedContentQuery, learnedContentTypeFilter],
  );
  const learnedContentMonths = useMemo(() => getLearnedContentMonths(activeData.learnedContents), [activeData.learnedContents]);
  const learnedContentStats = useMemo(
    () => getLearnedContentStats(activeData.learnedContents, todayMonth),
    [activeData.learnedContents, todayMonth],
  );
  const visibleAiLearnedContents = useMemo(
    () => getVisibleAiLearnedContents(activeData.aiLearnedContents, aiLearningQuery, aiLearningTypeFilter, aiLearningDirectionFilter, aiLearningMonthFilter),
    [activeData.aiLearnedContents, aiLearningDirectionFilter, aiLearningMonthFilter, aiLearningQuery, aiLearningTypeFilter],
  );
  const aiLearnedContentMonths = useMemo(() => getAiLearnedContentMonths(activeData.aiLearnedContents), [activeData.aiLearnedContents]);
  const aiLearnedContentStats = useMemo(
    () => getAiLearnedContentStats(activeData.aiLearnedContents, todayMonth),
    [activeData.aiLearnedContents, todayMonth],
  );
  const visibleAiPrelearningRecords = useMemo(
    () => getVisibleAiPrelearningRecords(activeData.aiPrelearningRecords, aiPrelearningQuery, aiPrelearningTypeFilter, aiPrelearningDirectionFilter, aiPrelearningPriorityFilter, aiPrelearningStatusFilter),
    [activeData.aiPrelearningRecords, aiPrelearningDirectionFilter, aiPrelearningPriorityFilter, aiPrelearningQuery, aiPrelearningStatusFilter, aiPrelearningTypeFilter],
  );
  const aiPrelearningStats = useMemo(
    () => getAiPrelearningStats(activeData.aiPrelearningRecords),
    [activeData.aiPrelearningRecords],
  );
  const visibleAiAnimeDramas = useMemo(
    () => getVisibleAiAnimeDramas(activeData.aiAnimeDramas, aiAnimeDramaQuery, aiAnimeDramaGenreFilter, aiAnimeDramaRatingFilter),
    [activeData.aiAnimeDramas, aiAnimeDramaGenreFilter, aiAnimeDramaQuery, aiAnimeDramaRatingFilter],
  );
  const aiAnimeDramaGenres = useMemo(
    () => getAiAnimeDramaGenres(activeData.aiAnimeDramas),
    [activeData.aiAnimeDramas],
  );
  const onlineExperienceCategories = useMemo(() => getOnlineExperienceCategories(activeData.onlineExperiences), [activeData.onlineExperiences]);
  const onlineExperienceSources = useMemo(() => getOnlineExperienceSources(activeData.onlineExperiences), [activeData.onlineExperiences]);
  const onlineExperienceStats = useMemo(
    () => getOnlineExperienceStats(activeData.onlineExperiences, todayMonth),
    [activeData.onlineExperiences, todayMonth],
  );
  const visibleOnlineExperiences = useMemo(
    () => getVisibleOnlineExperiences(activeData.onlineExperiences, onlineExperienceQuery, onlineExperienceCategoryFilter, onlineExperienceSourceFilter),
    [activeData.onlineExperiences, onlineExperienceCategoryFilter, onlineExperienceQuery, onlineExperienceSourceFilter],
  );
  const pastMemoryStages = useMemo(() => getPastMemoryStages(activeData.pastMemories), [activeData.pastMemories]);
  const pastMemoryGroups = useMemo(
    () => getPastMemoryGroups(activeData.pastMemories, pastMemoryQuery, pastMemoryStageFilter),
    [activeData.pastMemories, pastMemoryQuery, pastMemoryStageFilter],
  );
  const lifeExperienceGroups = useMemo(
    () => getLifeExperienceGroups(activeData.lifeExperiences, lifeExperienceQuery),
    [activeData.lifeExperiences, lifeExperienceQuery],
  );
  const annualPlansForYear = activeData.annualPlans[annualPlanYear] ?? [];
  const annualPlanCategories = useMemo(
    () => getAnnualPlanCategories(annualPlansForYear),
    [annualPlansForYear],
  );
  const annualPlanStats = useMemo(
    () => getAnnualPlanStats(annualPlansForYear),
    [annualPlansForYear],
  );
  const visibleAnnualPlans = useMemo(
    () => getVisibleAnnualPlans(annualPlansForYear, annualPlanQuery, annualPlanCategoryFilter, annualPlanStatusFilter, annualPlanDifficultyFilter),
    [annualPlanCategoryFilter, annualPlanDifficultyFilter, annualPlanQuery, annualPlanStatusFilter, annualPlansForYear],
  );
  const visibleWardrobeItems = useMemo(
    () => getActiveWardrobeItems(activeData.wardrobeItems, wardrobeQuery, wardrobeCategoryFilter, wardrobeMonthFilter),
    [activeData.wardrobeItems, wardrobeCategoryFilter, wardrobeMonthFilter, wardrobeQuery],
  );
  const archivedWardrobeItems = useMemo(
    () => getArchivedWardrobeItems(activeData.wardrobeItems, wardrobeQuery),
    [activeData.wardrobeItems, wardrobeQuery],
  );
  const wardrobeCategories = useMemo(() => getWardrobeCategories(activeData.wardrobeItems), [activeData.wardrobeItems]);
  const wardrobeMonths = useMemo(() => getWardrobeMonths(activeData.wardrobeItems), [activeData.wardrobeItems]);
  const videoInspirationChannels = useMemo(
    () => getVideoInspirationChannels(activeData.videoInspirations),
    [activeData.videoInspirations],
  );
  const visibleVideoInspirations = useMemo(
    () => getVisibleVideoInspirations(activeData.videoInspirations, videoInspirationQuery, videoInspirationChannelFilter),
    [activeData.videoInspirations, videoInspirationChannelFilter, videoInspirationQuery],
  );
  const visibleVideoNotes = useMemo(
    () => getVisibleVideoNotes(activeData.videoNotes, videoNoteQuery),
    [activeData.videoNotes, videoNoteQuery],
  );
  const visibleMetaLearningAbilities = useMemo(
    () => getVisibleMetaLearningAbilities(activeData.metaLearningAbilities, metaLearningQuery, metaLearningMasteryFilter),
    [activeData.metaLearningAbilities, metaLearningMasteryFilter, metaLearningQuery],
  );
  const workExperienceMonths = useMemo(() => getWorkExperienceMonths(activeData.workExperiences), [activeData.workExperiences]);
  const visibleWorkExperiences = useMemo(
    () => getVisibleWorkExperiences(activeData.workExperiences, workExperienceQuery, workExperienceMonthFilter),
    [activeData.workExperiences, workExperienceMonthFilter, workExperienceQuery],
  );
  const marriagePrincipleCategories = useMemo(
    () => getMarriagePrincipleCategories(activeData.marriagePrinciples),
    [activeData.marriagePrinciples],
  );
  const visibleMarriagePrinciples = useMemo(
    () => getVisibleMarriagePrinciples(activeData.marriagePrinciples, marriagePrincipleQuery, marriagePrincipleCategoryFilter),
    [activeData.marriagePrinciples, marriagePrincipleCategoryFilter, marriagePrincipleQuery],
  );
  const canUndo = dataHistory.canUndo;
  const canRedo = dataHistory.canRedo;
  const canDragTasks = isUnfilteredTaskView(filters);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.backgroundTheme = backgroundTheme;
    if (!storageReady || (authenticationRequired && !authenticated)) return;
    let cancelled = false;
    savePrefsToProject(prefs).then((result) => {
      if (cancelled) return;
      if (!result.ok && result.conflict && window.confirm(`${result.message}。是否立即刷新页面？`)) {
        window.location.reload();
        return;
      }
      setProjectSaveStatus(
        result.ok
          ? { state: "saved", message: "已保存到项目文件" }
          : { state: "fallback", message: result.conflict ? result.message || "保存冲突，请刷新页面" : `${result.message}，当前仅暂存到浏览器本地` },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [authenticated, authenticationRequired, backgroundTheme, prefs, storageReady, theme]);

  useEffect(() => {
    if (!storageReady || !data || (authenticationRequired && !authenticated)) return;
    let cancelled = false;
    saveDataToProject(data).then((result) => {
      if (cancelled) return;
      if (!result.ok && result.conflict && window.confirm(`${result.message}。是否立即刷新页面？`)) {
        window.location.reload();
        return;
      }
      setProjectSaveStatus(
        result.ok
          ? { state: "saved", message: "已保存到项目文件" }
          : { state: "fallback", message: result.conflict ? result.message || "保存冲突，请刷新页面" : `${result.message}，当前仅暂存到浏览器本地` },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [authenticated, authenticationRequired, data, storageReady]);

  useEffect(() => {
    if (canDragTasks) return;
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  }, [canDragTasks]);

  useEffect(() => {
    if (videoInspirationChannelFilter === "all" || videoInspirationChannels.includes(videoInspirationChannelFilter)) return;
    setVideoInspirationChannelFilter("all");
  }, [videoInspirationChannelFilter, videoInspirationChannels]);

  useEffect(() => {
    setEditingWeeklyTaskId(null);
    setWeeklyEditText("");
  }, [currentWeek]);

  useEffect(() => {
    setEditingAwesomeRecordId(null);
    setAwesomeEditText("");
  }, [currentDay]);

  useEffect(() => {
    setEditingMonthlyTaskId(null);
    setMonthlyEditDraft({ text: "", description: "" });
  }, [currentMonth]);

  useEffect(() => {
    setEditingHabitId(null);
    setHabitEditDraft(blankHabitDraft);
  }, [habitDay]);

  useEffect(() => {
    let cancelled = false;
    getAuthSession()
      .then((session) => {
        if (cancelled) return;
        setAuthenticationRequired(session.authenticationRequired);
        setAuthenticated(session.authenticated);
        setAuthReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        // 保留本地离线兜底：本机 API 尚未启动时，仍按既有逻辑读取浏览器缓存。
        setAuthenticationRequired(false);
        setAuthenticated(true);
        setAuthReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authReady || (authenticationRequired && !authenticated)) return;
    let cancelled = false;
    Promise.all([loadDataFromProject(), loadPrefsFromProject()]).then(([projectData, projectPrefs]) => {
      if (cancelled) return;
      const today = dateKey(new Date());
      setData(applyAutoCarryOverForDay(seedToday(projectData, projectPrefs.defaultTasks), today));
      dataHistory.resetHistory();
      setPrefs(projectPrefs);
      setStorageReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, authenticated, authenticationRequired]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!loginPassword) return;
    setLoginSubmitting(true);
    setLoginError("");
    try {
      await loginWithPassword(loginPassword);
      setLoginPassword("");
      setAuthenticated(true);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "登录失败，请稍后重试");
    } finally {
      setLoginSubmitting(false);
    }
  }

  async function handleLogout() {
    await logout();
    setStorageReady(false);
    setData(null);
    setAuthenticated(false);
    setLoginError("");
  }

  function updateData(updater: (value: TodoData) => TodoData) {
    if (!data) return;
    const next = updater(data);
    if (next === data || JSON.stringify(next) === JSON.stringify(data)) return;
    dataHistory.pushHistory(data);
    setData(next);
  }

  function updatePrefs(updater: (value: AppPrefs) => AppPrefs) {
    setPrefs((value) => updater(value));
  }

  function toggleFrequentNavigationView(view: AppView) {
    updatePrefs((value) => ({ ...value, frequentViews: toggleFrequentView(value.frequentViews, view) }));
  }

  function undoData() {
    if (!data) return;
    dataHistory.undoData(data, (previous) => {
      setData(previous);
      setSelectedId(null);
      setEditingTask(null);
      setEditingWeeklyTaskId(null);
      setWeeklyEditText("");
      setEditingAwesomeRecordId(null);
      setAwesomeEditText("");
      setEditingMonthlyTaskId(null);
      setMonthlyEditDraft({ text: "", description: "" });
      setEditingDeliveryId(null);
      setDeliveryEditDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
      setEditingHabitId(null);
      setHabitEditDraft(blankHabitDraft);
      setEditingInspirationId(null);
      setInspirationEditDraft({ title: "", body: "" });
      setEditingDailyReadingId(null);
      setDailyReadingEditDraft({ title: "", body: "", source: "", sortOrder: "" });
      setEditingArgumentReflectionId(null);
      setArgumentReflectionEditDraft(createBlankArgumentReflectionDraft());
      setEditingDivorcePlanId(null);
      setDivorcePlanEditDraft(createBlankDivorcePlanDraft());
      setEditingVideoInspirationId(null);
      setVideoInspirationEditDraft(blankVideoInspirationDraft);
      setEditingVideoNoteId(null);
      setVideoNoteEditDraft(blankVideoNoteDraft);
      setEditingMetaLearningId(null);
      setMetaLearningEditDraft(blankMetaLearningDraft);
      setEditingKindnessId(null);
      setKindnessEditDraft(createBlankKindnessDraft());
      setEditingStudyGrowthId(null);
      setStudyGrowthEditDraft(blankStudyGrowthEditDraft);
      setEditingSkincareId(null);
      setSkincareEditDraft(blankSkincareDraft);
      setEditingRewardRuleId(null);
      setRewardRuleEditDraft(createBlankRewardRuleDraft());
      setEditingMarriagePrincipleId(null);
      setMarriagePrincipleEditDraft(blankMarriagePrincipleDraft);
    });
  }

  function redoData() {
    if (!data) return;
    dataHistory.redoData(data, (next) => {
      setData(next);
      setSelectedId(null);
      setEditingTask(null);
      setEditingWeeklyTaskId(null);
      setWeeklyEditText("");
      setEditingAwesomeRecordId(null);
      setAwesomeEditText("");
      setEditingMonthlyTaskId(null);
      setMonthlyEditDraft({ text: "", description: "" });
      setEditingDeliveryId(null);
      setDeliveryEditDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
      setEditingHabitId(null);
      setHabitEditDraft(blankHabitDraft);
      setEditingInspirationId(null);
      setInspirationEditDraft({ title: "", body: "" });
      setEditingDailyReadingId(null);
      setDailyReadingEditDraft({ title: "", body: "", source: "", sortOrder: "" });
      setEditingArgumentReflectionId(null);
      setArgumentReflectionEditDraft(createBlankArgumentReflectionDraft());
      setEditingDivorcePlanId(null);
      setDivorcePlanEditDraft(createBlankDivorcePlanDraft());
      setEditingVideoInspirationId(null);
      setVideoInspirationEditDraft(blankVideoInspirationDraft);
      setEditingVideoNoteId(null);
      setVideoNoteEditDraft(blankVideoNoteDraft);
      setEditingMetaLearningId(null);
      setMetaLearningEditDraft(blankMetaLearningDraft);
      setEditingKindnessId(null);
      setKindnessEditDraft(createBlankKindnessDraft());
      setEditingStudyGrowthId(null);
      setStudyGrowthEditDraft(blankStudyGrowthEditDraft);
      setEditingSkincareId(null);
      setSkincareEditDraft(blankSkincareDraft);
      setEditingRewardRuleId(null);
      setRewardRuleEditDraft(createBlankRewardRuleDraft());
      setEditingMarriagePrincipleId(null);
      setMarriagePrincipleEditDraft(blankMarriagePrincipleDraft);
    });
  }

  function changeView(view: AppView) {
    setActiveView(view);
    if (view !== "aiLearning") setPendingAiPrelearningTransferId(null);
    if (view === "dashboard") {
      const today = dateKey(new Date());
      updateData((value) => applyAutoCarryOverForDay(applyDefaultTasks(value, today, defaultTasks), today));
    }
    if (view === "daily") {
      updateData((value) => applyTasksForDay(value, currentDay));
    }
    if (view === "habits") {
      setHabitDate(new Date());
    }
  }

  function openTodayDaily() {
    const today = new Date();
    const nextDay = dateKey(today);
    setCurrentDate(today);
    setActiveView("daily");
    setSelectedId(null);
    updateData((value) => applyAutoCarryOverForDay(applyDefaultTasks(value, nextDay, defaultTasks), nextDay));
  }

  function openTodayHabits() {
    setHabitDate(new Date());
    setActiveView("habits");
  }

  function setDay(nextDate: Date) {
    const nextDay = dateKey(nextDate);
    setCurrentDate(nextDate);
    setSelectedId(null);
    updateData((value) => applyTasksForDay(value, nextDay));
  }

  function setMonth(nextDate: Date) {
    if (Number.isNaN(nextDate.getTime())) return;
    setCurrentDate(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
    setSelectedId(null);
  }

  function replaceTasks(day: string, tasks: TodoTask[]) {
    updateData((value) => {
      const todos = { ...value.todos };
      if (tasks.length) {
        todos[day] = tasks;
      } else {
        delete todos[day];
      }
      return { ...value, todos };
    });
  }

  function replaceWeeklyTasks(week: string, tasks: WeeklyTask[]) {
    updateData((value) => {
      const weeklyTodos = { ...value.weeklyTodos };
      if (tasks.length) {
        weeklyTodos[week] = tasks;
      } else {
        delete weeklyTodos[week];
      }
      return { ...value, weeklyTodos };
    });
  }

  function replaceAwesomeRecords(day: string, records: AwesomeRecord[]) {
    updateData((value) => {
      const awesomeRecords = { ...value.awesomeRecords };
      if (records.length) {
        awesomeRecords[day] = records;
      } else {
        delete awesomeRecords[day];
      }
      return { ...value, awesomeRecords };
    });
  }

  function replaceMonthlyTasks(month: string, tasks: MonthlyTask[]) {
    updateData((value) => {
      const monthlyTodos = { ...value.monthlyTodos };
      if (tasks.length) {
        monthlyTodos[month] = tasks;
      } else {
        delete monthlyTodos[month];
      }
      return { ...value, monthlyTodos };
    });
  }

  function replaceDeliveries(deliveries: DeliveryRecord[]) {
    updateData((value) => ({ ...value, deliveries }));
  }

  function replaceHabits(habits: Habit[]) {
    updateData((value) => ({ ...value, habits }));
  }

  function replaceInspirations(inspirations: InspirationRecord[]) {
    updateData((value) => ({ ...value, inspirations }));
  }

  function replaceDailyReadings(dailyReadings: DailyReadingRecord[]) {
    updateData((value) => ({ ...value, dailyReadings }));
  }

  function replaceArgumentReflections(argumentReflections: ArgumentReflectionRecord[]) {
    updateData((value) => ({ ...value, argumentReflections }));
  }

  function replaceDivorcePlans(divorcePlans: DivorcePlanRecord[]) {
    updateData((value) => ({ ...value, divorcePlans }));
  }

  function replaceBooks(books: BookRecord[]) {
    updateData((value) => ({ ...value, books }));
  }

  function replaceKindnessRecords(kindnessRecords: KindnessRecord[]) {
    updateData((value) => ({ ...value, kindnessRecords }));
  }

  function replaceStudyGrowthRecords(studyGrowthRecords: StudyGrowthRecord[]) {
    updateData((value) => ({ ...value, studyGrowthRecords }));
  }

  function replaceSkincareProducts(skincareProducts: SkincareProductRecord[]) {
    updateData((value) => ({ ...value, skincareProducts }));
  }

  function addSkincareCategory(name: string) {
    const category = normalizeSkincareCategoryName(name);
    if (!category) return;
    if (skincareCategories.some((item) => sameSkincareCategory(item, category))) {
      window.alert("类型已存在。");
      return;
    }
    updateData((value) => ({ ...value, skincareCategories: [...value.skincareCategories, category] }));
  }

  function renameSkincareCategory(index: number, name: string) {
    const previous = skincareCategories[index];
    const category = normalizeSkincareCategoryName(name);
    if (!previous || !category) return;
    if (skincareCategories.some((item, itemIndex) => itemIndex !== index && sameSkincareCategory(item, category))) {
      window.alert("类型已存在。");
      return;
    }
    updateData((value) => ({
      ...value,
      skincareCategories: value.skincareCategories.map((item, itemIndex) => itemIndex === index ? category : item),
      skincareProducts: value.skincareProducts.map((product) => sameSkincareCategory(product.category, previous) ? { ...product, category, updated_at: nowStamp() } : product),
    }));
    setSkincareDraft((draft) => sameSkincareCategory(draft.category, previous) ? { ...draft, category } : draft);
    setSkincareEditDraft((draft) => sameSkincareCategory(draft.category, previous) ? { ...draft, category } : draft);
    setSkincareCategoryFilter((filter) => filter !== "all" && sameSkincareCategory(filter, previous) ? category : filter);
  }

  function deleteSkincareCategory(index: number) {
    const category = skincareCategories[index];
    const remaining = skincareCategories.filter((_, itemIndex) => itemIndex !== index);
    const fallback = remaining.find((item) => sameSkincareCategory(item, "其他")) ?? "";
    const targetLabel = fallback || "未分类";
    if (!category || !window.confirm(`确定删除类型“${category}”吗？关联产品将改为“${targetLabel}”。`)) return;
    updateData((value) => ({
      ...value,
      skincareCategories: remaining,
      skincareProducts: value.skincareProducts.map((product) => sameSkincareCategory(product.category, category) ? { ...product, category: fallback, updated_at: nowStamp() } : product),
    }));
    setSkincareDraft((draft) => sameSkincareCategory(draft.category, category) ? { ...draft, category: fallback } : draft);
    setSkincareEditDraft((draft) => sameSkincareCategory(draft.category, category) ? { ...draft, category: fallback } : draft);
    setSkincareCategoryFilter((filter) => filter !== "all" && sameSkincareCategory(filter, category) ? "all" : filter);
  }

  function moveSkincareCategoryItem(index: number, direction: -1 | 1) {
    updateData((value) => ({ ...value, skincareCategories: moveSkincareCategory(value.skincareCategories, index, direction) }));
  }

  function replaceRewardRules(rewardRules: RewardRuleRecord[]) {
    updateData((value) => ({ ...value, rewardRules }));
  }

  function replaceLearnedContents(learnedContents: LearnedContentRecord[]) {
    updateData((value) => ({ ...value, learnedContents }));
  }

  function replaceAiLearnedContents(aiLearnedContents: AiLearningRecord[]) {
    updateData((value) => ({ ...value, aiLearnedContents }));
  }

  function replaceAiPrelearningRecords(aiPrelearningRecords: AiPrelearningRecord[]) {
    updateData((value) => ({ ...value, aiPrelearningRecords }));
  }

  function replaceAiAnimeDramas(aiAnimeDramas: AiAnimeDramaRecord[]) {
    updateData((value) => ({ ...value, aiAnimeDramas }));
  }

  function replaceOnlineExperiences(onlineExperiences: OnlineExperienceRecord[]) {
    updateData((value) => ({ ...value, onlineExperiences }));
  }

  function replaceWardrobeItems(wardrobeItems: WardrobeItemRecord[]) {
    updateData((value) => ({ ...value, wardrobeItems }));
  }

  function replacePastMemories(pastMemories: PastMemoryRecord[]) {
    updateData((value) => ({ ...value, pastMemories }));
  }

  function replaceLifeExperiences(lifeExperiences: LifeExperienceRecord[]) {
    updateData((value) => ({ ...value, lifeExperiences }));
  }

  function replaceAnnualPlans(year: string, records: AnnualPlanRecord[]) {
    updateData((value) => ({ ...value, annualPlans: { ...value.annualPlans, [year]: records } }));
  }

  function replaceVideoInspirations(videoInspirations: VideoInspirationRecord[]) {
    updateData((value) => ({ ...value, videoInspirations }));
  }

  function replaceVideoNotes(videoNotes: VideoNoteRecord[]) {
    updateData((value) => ({ ...value, videoNotes }));
  }

  function replaceMetaLearningAbilities(metaLearningAbilities: MetaLearningAbility[]) {
    updateData((value) => ({ ...value, metaLearningAbilities }));
  }

  function replaceWorkExperiences(workExperiences: WorkExperienceRecord[]) {
    updateData((value) => ({ ...value, workExperiences }));
  }

  function replaceMarriagePrinciples(marriagePrinciples: MarriagePrincipleRecord[]) {
    updateData((value) => ({ ...value, marriagePrinciples }));
  }

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (!draft.text.trim()) return;
    const task = createTask(draft);
    replaceTasks(currentDay, [task, ...allTasks]);
    setSelectedId(task.id);
    setDraft(blankDraft);
  }

  function addWeeklyTask(event: FormEvent) {
    event.preventDefault();
    const text = weeklyDraft.trim();
    if (!text) return;
    replaceWeeklyTasks(currentWeek, [...weeklyTasks, createWeeklyTask(text)]);
    setWeeklyDraft("");
  }

  function toggleWeeklyTask(taskId: string) {
    replaceWeeklyTasks(
      currentWeek,
      weeklyTasks.map((task) => {
        if (task.id !== taskId) return task;
        const done = !task.done;
        return {
          ...task,
          done,
          done_at: done ? nowStamp() : null,
        };
      }),
    );
  }

  function startWeeklyEdit(task: WeeklyTask) {
    setEditingWeeklyTaskId(task.id);
    setWeeklyEditText(task.text);
  }

  function saveWeeklyEdit(taskId: string) {
    const text = weeklyEditText.trim();
    if (!text) return;
    replaceWeeklyTasks(
      currentWeek,
      weeklyTasks.map((task) => (task.id === taskId ? { ...task, text } : task)),
    );
    setEditingWeeklyTaskId(null);
    setWeeklyEditText("");
  }

  function deleteWeeklyTask(taskId: string) {
    const task = weeklyTasks.find((item) => item.id === taskId);
    if (!task) return;
    if (!window.confirm(`确定删除本周待办“${task.text}”吗？删除后可以用撤销恢复。`)) return;
    replaceWeeklyTasks(
      currentWeek,
      weeklyTasks.filter((item) => item.id !== taskId),
    );
    if (editingWeeklyTaskId === taskId) {
      setEditingWeeklyTaskId(null);
      setWeeklyEditText("");
    }
  }

  function addAwesomeRecord(event: FormEvent) {
    event.preventDefault();
    const text = awesomeDraft.trim();
    if (!text) return;
    replaceAwesomeRecords(currentDay, [createAwesomeRecord(text), ...awesomeRecords]);
    setAwesomeDraft("");
  }

  function startAwesomeEdit(record: AwesomeRecord) {
    setEditingAwesomeRecordId(record.id);
    setAwesomeEditText(record.text);
  }

  function saveAwesomeEdit(recordId: string) {
    const text = awesomeEditText.trim();
    if (!text) return;
    replaceAwesomeRecords(
      currentDay,
      awesomeRecords.map((record) => (record.id === recordId ? { ...record, text } : record)),
    );
    setEditingAwesomeRecordId(null);
    setAwesomeEditText("");
  }

  function deleteAwesomeRecord(recordId: string) {
    const record = awesomeRecords.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定删除真棒记录“${record.text}”吗？删除后可以用撤销恢复。`)) return;
    replaceAwesomeRecords(
      currentDay,
      awesomeRecords.filter((item) => item.id !== recordId),
    );
    if (editingAwesomeRecordId === recordId) {
      setEditingAwesomeRecordId(null);
      setAwesomeEditText("");
    }
  }

  function addMonthlyTask(event: FormEvent) {
    event.preventDefault();
    const text = monthlyDraft.text.trim();
    if (!text) return;
    replaceMonthlyTasks(currentMonth, [createMonthlyTask(text, monthlyDraft.description), ...monthlyTasks]);
    setMonthlyDraft({ text: "", description: "" });
  }

  function toggleMonthlyTask(taskId: string) {
    replaceMonthlyTasks(
      currentMonth,
      monthlyTasks.map((task) => {
        if (task.id !== taskId) return task;
        const done = !task.done;
        return {
          ...task,
          done,
          done_at: done ? nowStamp() : null,
        };
      }),
    );
  }

  function startMonthlyEdit(task: MonthlyTask) {
    setEditingMonthlyTaskId(task.id);
    setMonthlyEditDraft({ text: task.text, description: task.description });
  }

  function saveMonthlyEdit(taskId: string) {
    const text = monthlyEditDraft.text.trim();
    if (!text) return;
    replaceMonthlyTasks(
      currentMonth,
      monthlyTasks.map((task) =>
        task.id === taskId ? { ...task, text, description: monthlyEditDraft.description.trim() } : task,
      ),
    );
    setEditingMonthlyTaskId(null);
    setMonthlyEditDraft({ text: "", description: "" });
  }

  function deleteMonthlyTask(taskId: string) {
    const task = monthlyTasks.find((item) => item.id === taskId);
    if (!task) return;
    if (!window.confirm(`确定删除每月待办“${task.text}”吗？删除后可以用撤销恢复。`)) return;
    replaceMonthlyTasks(
      currentMonth,
      monthlyTasks.filter((item) => item.id !== taskId),
    );
    if (editingMonthlyTaskId === taskId) {
      setEditingMonthlyTaskId(null);
      setMonthlyEditDraft({ text: "", description: "" });
    }
  }

  function addDelivery(event: FormEvent) {
    event.preventDefault();
    const name = deliveryDraft.name.trim();
    const platform = deliveryDraft.platform.trim();
    const sequence = parseDeliverySequence(deliveryDraft.sequence);
    if (!name || !platform) return;
    if (sequence === null) {
      window.alert("快递序号只能填写非 0 整数。");
      return;
    }
    const conflict = findDeliveryBySequence(allDeliveries, sequence);
    if (conflict) {
      window.alert(`序号 #${sequence} 已被快递“${conflict.name}”占用。`);
      return;
    }
    replaceDeliveries([createDelivery(name, platform, deliveryDraft.note, deliveryDraft.purchased_at, sequence), ...allDeliveries]);
    setDeliveryDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
  }

  function changeDeliveryStatus(deliveryId: string, status: DeliveryStatus) {
    replaceDeliveries(
      allDeliveries.map((delivery) => {
        if (delivery.id !== deliveryId) return delivery;
        return {
          ...delivery,
          status,
          picked_at: status === "picked" ? (delivery.status === "picked" ? delivery.picked_at : nowStamp()) : null,
        };
      }),
    );
  }

  function addHabit(event: FormEvent) {
    event.preventDefault();
    if (!canEditHabitDay) return;
    const name = habitDraft.name.trim();
    if (!name) return;
    const existingHabit = activeHabits.find((habit) => habit.name.trim().toLowerCase() === name.toLowerCase());
    if (existingHabit) {
      if (isWakeUpHabitAutoManaged(existingHabit, habitDay)) {
        setHabitDraft(blankHabitDraft);
        return;
      }
      updateData((value) => ({ ...value, habitChecks: setHabitCheckForDay(value.habitChecks, habitDay, existingHabit.id, todayDay, true) }));
      setHabitDraft(blankHabitDraft);
      return;
    }
    replaceHabits([createHabit(name, habitDraft.note), ...activeData.habits]);
    setHabitDraft(blankHabitDraft);
  }

  function startHabitEdit(habit: Habit) {
    setEditingHabitId(habit.id);
    setHabitEditDraft({ name: habit.name, note: habit.note });
  }

  function saveHabitEdit(habitId: string) {
    if (!canEditHabitDay) return;
    const name = habitEditDraft.name.trim();
    if (!name) return;
    replaceHabits(
      activeData.habits.map((habit) => (habit.id === habitId ? { ...habit, name, note: habitEditDraft.note.trim() } : habit)),
    );
    setEditingHabitId(null);
    setHabitEditDraft(blankHabitDraft);
  }

  function deleteHabit(habitId: string) {
    if (!canEditHabitDay) return;
    const habit = activeData.habits.find((item) => item.id === habitId);
    if (!habit) return;
    if (!window.confirm(`确定归档习惯“${habit.name}”吗？历史打卡记录会保留。`)) return;
    replaceHabits(activeData.habits.map((item) => (item.id === habitId ? { ...item, archived_at: nowStamp() } : item)));
    if (editingHabitId === habitId) {
      setEditingHabitId(null);
      setHabitEditDraft(blankHabitDraft);
    }
  }

  function toggleHabit(habitId: string) {
    if (!canEditHabitDay) return;
    const habit = activeData.habits.find((item) => item.id === habitId);
    if (habit && isWakeUpHabitAutoManaged(habit, habitDay)) return;
    updateData((value) => ({ ...value, habitChecks: toggleHabitCheckForDay(value.habitChecks, habitDay, habitId, todayDay) }));
  }

  function addInspiration(event: FormEvent) {
    event.preventDefault();
    const title = inspirationDraft.title.trim();
    if (!title) return;
    replaceInspirations([createInspiration(title, inspirationDraft.body), ...activeData.inspirations]);
    setInspirationDraft({ title: "", body: "" });
  }

  function startInspirationEdit(record: InspirationRecord) {
    setEditingInspirationId(record.id);
    setInspirationEditDraft({ title: record.title, body: record.body });
  }

  function saveInspirationEdit(recordId: string) {
    const title = inspirationEditDraft.title.trim();
    if (!title) return;
    replaceInspirations(
      activeData.inspirations.map((record) =>
        record.id === recordId ? { ...record, title, body: inspirationEditDraft.body.trim() } : record,
      ),
    );
    setEditingInspirationId(null);
    setInspirationEditDraft({ title: "", body: "" });
  }

  function toggleInspirationPinned(recordId: string) {
    replaceInspirations(
      activeData.inspirations.map((record) => (record.id === recordId ? { ...record, pinned: !record.pinned } : record)),
    );
  }

  function archiveInspiration(recordId: string) {
    const record = activeData.inspirations.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档灵感“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceInspirations(activeData.inspirations.map((item) => (item.id === recordId ? { ...item, archived_at: nowStamp() } : item)));
    if (editingInspirationId === recordId) {
      setEditingInspirationId(null);
      setInspirationEditDraft({ title: "", body: "" });
    }
  }

  function addDailyReading(event: FormEvent) {
    event.preventDefault();
    const title = dailyReadingDraft.title.trim();
    const body = dailyReadingDraft.body.trim();
    if (!title || !body) return;
    updateData((value) => {
      const record = createDailyReading(
        title,
        body,
        dailyReadingDraft.source,
        value.dailyReadings.filter((item) => !item.archived_at).length + 1,
      );
      return {
        ...value,
        dailyReadings: [...value.dailyReadings, record],
      };
    });
    setDailyReadingDraft({ title: "", body: "", source: "" });
  }

  function startDailyReadingEdit(record: DailyReadingRecord) {
    setEditingDailyReadingId(record.id);
    setDailyReadingEditDraft({ title: record.title, body: record.body, source: record.source, sortOrder: String(record.sort_order) });
  }

  function saveDailyReadingEdit(recordId: string) {
    const title = dailyReadingEditDraft.title.trim();
    const body = dailyReadingEditDraft.body.trim();
    if (!title || !body) return;
    const activeCount = activeData.dailyReadings.filter((record) => !record.archived_at).length;
    const targetPosition = Math.min(Math.max(Number.parseInt(dailyReadingEditDraft.sortOrder, 10) || 1, 1), activeCount);
    updateData((value) => ({
      ...value,
      dailyReadings: reorderDailyReadings(
        value.dailyReadings.map((record) =>
          record.id === recordId ? { ...record, title, body, source: dailyReadingEditDraft.source.trim() } : record,
        ),
        recordId,
        targetPosition,
      ),
    }));
    setEditingDailyReadingId(null);
    setDailyReadingEditDraft({ title: "", body: "", source: "", sortOrder: "" });
  }

  function archiveDailyReading(recordId: string) {
    const record = activeData.dailyReadings.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档必读文案“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    updateData((value) => ({
      ...value,
      dailyReadings: value.dailyReadings.map((item) => (item.id === recordId ? { ...item, archived_at: nowStamp() } : item)),
    }));
    if (editingDailyReadingId === recordId) {
      setEditingDailyReadingId(null);
      setDailyReadingEditDraft({ title: "", body: "", source: "", sortOrder: "" });
    }
  }

  function addArgumentReflection(event: FormEvent) {
    event.preventDefault();
    const draft = argumentReflectionDraft;
    if (![draft.topic, draft.occurred_at, draft.content].every((value) => value.trim())) return;
    replaceArgumentReflections([
      createArgumentReflection(draft.topic, draft.occurred_at, draft.content),
      ...activeData.argumentReflections,
    ]);
    setArgumentReflectionDraft(createBlankArgumentReflectionDraft());
  }

  function addDivorcePlan(event: FormEvent) {
    event.preventDefault();
    const draft = divorcePlanDraft;
    if (![draft.title, draft.occurred_at, draft.content].every((value) => value.trim())) return;
    replaceDivorcePlans([
      createDivorcePlan(draft.title, draft.occurred_at, draft.content),
      ...activeData.divorcePlans,
    ]);
    setDivorcePlanDraft(createBlankDivorcePlanDraft());
  }

  function addBook(event: FormEvent) {
    event.preventDefault();
    const title = bookDraft.title.trim();
    if (!title) return;
    replaceBooks([createBook(title, bookDraft.author, bookDraft.note, bookDraft.status), ...activeData.books]);
    setBookDraft(blankBookDraft);
  }

  function addKindnessRecord(event: FormEvent) {
    event.preventDefault();
    const draft = kindnessDraft;
    if (![draft.title, draft.occurred_at, draft.content].every((value) => value.trim())) return;
    replaceKindnessRecords([
      createKindnessRecord(draft.title, draft.occurred_at, draft.content),
      ...activeData.kindnessRecords,
    ]);
    setKindnessDraft(createBlankKindnessDraft());
  }

  function startKindnessEdit(record: KindnessRecord) {
    setEditingKindnessId(record.id);
    setKindnessEditDraft({ title: record.title, occurred_at: record.occurred_at, content: record.content });
  }

  function saveKindnessEdit(recordId: string) {
    const draft = kindnessEditDraft;
    if (![draft.title, draft.occurred_at, draft.content].every((value) => value.trim())) return;
    replaceKindnessRecords(activeData.kindnessRecords.map((record) => record.id === recordId ? {
      ...record,
      title: draft.title.trim(),
      occurred_at: draft.occurred_at,
      content: draft.content.trim(),
    } : record));
    setEditingKindnessId(null);
    setKindnessEditDraft(createBlankKindnessDraft());
  }

  function addStudyGrowthRecord(event: FormEvent) {
    event.preventDefault();
    const title = studyGrowthDraft.title.trim();
    const content = studyGrowthDraft.content.trim();
    if (!title || !content) return;
    replaceStudyGrowthRecords([
      createStudyGrowthRecord(studyGrowthType, title, studyGrowthDraft.title_size, content, studyGrowthDraft.content_markdown, studyGrowthDraft.source),
      ...activeData.studyGrowthRecords,
    ]);
    setStudyGrowthDraft(blankStudyGrowthDraft);
  }

  function startStudyGrowthEdit(record: StudyGrowthRecord) {
    setEditingStudyGrowthId(record.id);
    setStudyGrowthEditDraft({ type: record.type, title: record.title, title_size: record.title_size, content: record.content, content_markdown: record.content_markdown, source: record.source });
  }

  function saveStudyGrowthEdit(recordId: string) {
    const title = studyGrowthEditDraft.title.trim();
    const content = studyGrowthMarkdownToPlainText(studyGrowthEditDraft.content_markdown);
    if (!title || !content) return;
    replaceStudyGrowthRecords(updateStudyGrowthRecord(activeData.studyGrowthRecords, recordId, {
      type: studyGrowthEditDraft.type,
      title,
      title_size: studyGrowthEditDraft.title_size,
      content,
      content_markdown: studyGrowthEditDraft.content_markdown,
      source: studyGrowthEditDraft.source,
    }, nowStamp()));
    setEditingStudyGrowthId(null);
    setStudyGrowthEditDraft(blankStudyGrowthEditDraft);
  }

  function changeStudyGrowthType(type: StudyGrowthType) {
    setStudyGrowthType(type);
    setEditingStudyGrowthId(null);
    setStudyGrowthEditDraft({ ...blankStudyGrowthEditDraft, type });
  }

  function addSkincareProduct(event: FormEvent) {
    event.preventDefault();
    const name = skincareDraft.name.trim();
    if (!name) return;
    replaceSkincareProducts([
      createSkincareProduct(name, skincareDraft.brand, skincareDraft.category, skincareDraft.description),
      ...activeData.skincareProducts,
    ]);
    setSkincareDraft(blankSkincareDraft);
  }

  function startSkincareEdit(product: SkincareProductRecord) {
    setEditingSkincareId(product.id);
    setSkincareEditDraft({ name: product.name, brand: product.brand, category: product.category, description: product.description });
  }

  function saveSkincareEdit(productId: string) {
    const name = skincareEditDraft.name.trim();
    if (!name) return;
    replaceSkincareProducts(activeData.skincareProducts.map((product) => product.id === productId ? {
      ...product,
      name,
      brand: skincareEditDraft.brand.trim(),
      category: skincareEditDraft.category,
      description: skincareEditDraft.description.trim(),
      updated_at: nowStamp(),
    } : product));
    setEditingSkincareId(null);
    setSkincareEditDraft(blankSkincareDraft);
  }

  function addRewardRule(event: FormEvent) {
    event.preventDefault();
    const name = rewardRuleDraft.name.trim();
    const sequence = parseRewardRuleSequence(rewardRuleDraft.sequence);
    const values = parseRewardRuleValues(rewardRuleDraft);
    if (sequence === null) {
      window.alert("请填写唯一正整数序号。");
      return;
    }
    if (activeData.rewardRules.some((rule) => rule.sequence === sequence)) {
      window.alert(`序号 #${sequence} 已被其他奖励规则占用。`);
      return;
    }
    if (!name || !values) {
      window.alert("请填写有效奖励金额；阶梯奖励至少需要两个金额递增的完整档位。");
      return;
    }
    replaceRewardRules(prependRewardRule(
      activeData.rewardRules,
      createRewardRule(sequence, name, rewardRuleDraft.mode, rewardRuleDraft.period, values.amountCents, values.tiers, rewardRuleDraft.requires_content, rewardRuleDraft.description),
    ));
    setRewardRuleDraft(createBlankRewardRuleDraft());
    setRewardRulePage(1);
  }

  function changeRewardRuleQuery(query: string) {
    setRewardRuleQuery(query);
    setRewardRulePage(1);
  }

  function changeRewardRuleStatusFilter(filter: RewardRuleStatusFilter) {
    setRewardRuleStatusFilter(filter);
    setRewardRulePage(1);
  }

  function addLearnedContent(event: FormEvent) {
    event.preventDefault();
    const title = learnedContentDraft.title.trim();
    const takeaway = learnedContentDraft.takeaway.trim();
    if (!title || !takeaway || !learnedContentDraft.completed_on) return;
    replaceLearnedContents([
      createLearnedContent(
        learnedContentDraft.type,
        title,
        learnedContentDraft.completed_on,
        learnedContentDraft.source,
        learnedContentDraft.url,
        takeaway,
      ),
      ...activeData.learnedContents,
    ]);
    setLearnedContentDraft(createBlankLearnedContentDraft());
  }

  function startLearnedContentEdit(record: LearnedContentRecord) {
    setEditingLearnedContentId(record.id);
    setLearnedContentEditDraft({
      type: record.type,
      title: record.title,
      completed_on: record.completed_on,
      source: record.source,
      url: record.url,
      takeaway: record.takeaway,
    });
  }

  function saveLearnedContentEdit(recordId: string) {
    const title = learnedContentEditDraft.title.trim();
    const takeaway = learnedContentEditDraft.takeaway.trim();
    if (!title || !takeaway || !learnedContentEditDraft.completed_on) return;
    replaceLearnedContents(activeData.learnedContents.map((record) => record.id === recordId ? {
      ...record,
      ...learnedContentEditDraft,
      title,
      source: learnedContentEditDraft.source.trim(),
      url: learnedContentEditDraft.url.trim(),
      takeaway,
      updated_at: nowStamp(),
    } : record));
    setEditingLearnedContentId(null);
    setLearnedContentEditDraft(createBlankLearnedContentDraft());
  }

  function deleteLearnedContent(recordId: string) {
    const record = activeData.learnedContents.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定删除“${record.title}”吗？`)) return;
    replaceLearnedContents(activeData.learnedContents.filter((item) => item.id !== recordId));
    if (editingLearnedContentId === recordId) {
      setEditingLearnedContentId(null);
      setLearnedContentEditDraft(createBlankLearnedContentDraft());
    }
  }

  function addAiLearning(event: FormEvent) {
    event.preventDefault();
    const title = aiLearningDraft.title.trim();
    const takeaway = aiLearningDraft.takeaway.trim();
    if (!title || !takeaway || !aiLearningDraft.completed_on) return;
    updateData((value) => {
      const source = pendingAiPrelearningTransferId
        ? value.aiPrelearningRecords.find((record) => record.id === pendingAiPrelearningTransferId && !record.transferred_at)
        : undefined;
      const learningRecord = {
        ...createAiLearnedContent(
        aiLearningDraft.type,
        aiLearningDraft.direction,
        title,
        aiLearningDraft.completed_on,
        aiLearningDraft.source,
        aiLearningDraft.url,
        takeaway,
        ),
        prelearning_id: source?.id ?? null,
      };
      const stamp = nowStamp();
      return {
        ...value,
        aiLearnedContents: [learningRecord, ...value.aiLearnedContents],
        aiPrelearningRecords: source ? value.aiPrelearningRecords.map((record) => record.id === source.id ? {
          ...record,
          transferred_at: stamp,
          ai_learning_id: learningRecord.id,
          updated_at: stamp,
        } : record) : value.aiPrelearningRecords,
      };
    });
    setAiLearningDraft(createBlankAiLearningDraft());
    setPendingAiPrelearningTransferId(null);
  }

  function startAiLearningEdit(record: AiLearningRecord) {
    setEditingAiLearningId(record.id);
    setAiLearningEditDraft({
      type: record.type,
      direction: record.direction,
      title: record.title,
      completed_on: record.completed_on,
      source: record.source,
      url: record.url,
      takeaway: record.takeaway,
    });
  }

  function saveAiLearningEdit(recordId: string) {
    const title = aiLearningEditDraft.title.trim();
    const takeaway = aiLearningEditDraft.takeaway.trim();
    if (!title || !takeaway || !aiLearningEditDraft.completed_on) return;
    replaceAiLearnedContents(activeData.aiLearnedContents.map((record) => record.id === recordId ? {
      ...record,
      ...aiLearningEditDraft,
      title,
      source: aiLearningEditDraft.source.trim(),
      url: aiLearningEditDraft.url.trim(),
      takeaway,
      updated_at: nowStamp(),
    } : record));
    setEditingAiLearningId(null);
    setAiLearningEditDraft(createBlankAiLearningDraft());
  }

  function deleteAiLearning(recordId: string) {
    const record = activeData.aiLearnedContents.find((item) => item.id === recordId);
    const message = record?.prelearning_id
      ? `删除“${record.title}”会同时删除对应的 AI预学习记录，确定继续吗？`
      : `确定删除“${record?.title}”吗？`;
    if (!record || !window.confirm(message)) return;
    updateData((value) => ({
      ...value,
      aiLearnedContents: value.aiLearnedContents.filter((item) => item.id !== recordId),
      aiPrelearningRecords: record.prelearning_id
        ? value.aiPrelearningRecords.filter((item) => item.id !== record.prelearning_id)
        : value.aiPrelearningRecords,
    }));
    if (editingAiLearningId === recordId) {
      setEditingAiLearningId(null);
      setAiLearningEditDraft(createBlankAiLearningDraft());
    }
  }

  function addAiPrelearning(event: FormEvent) {
    event.preventDefault();
    const title = aiPrelearningDraft.title.trim();
    if (!title) return;
    replaceAiPrelearningRecords([
      createAiPrelearningRecord(aiPrelearningDraft.type, aiPrelearningDraft.direction, aiPrelearningDraft.priority, title, aiPrelearningDraft.source, aiPrelearningDraft.url, aiPrelearningDraft.note),
      ...activeData.aiPrelearningRecords,
    ]);
    setAiPrelearningDraft(createBlankAiPrelearningDraft());
  }

  function startAiPrelearningEdit(record: AiPrelearningRecord) {
    setEditingAiPrelearningId(record.id);
    setAiPrelearningEditDraft({ type: record.type, direction: record.direction, priority: record.priority, title: record.title, source: record.source, url: record.url, note: record.note });
  }

  function saveAiPrelearningEdit(recordId: string) {
    const title = aiPrelearningEditDraft.title.trim();
    if (!title) return;
    replaceAiPrelearningRecords(activeData.aiPrelearningRecords.map((record) => record.id === recordId && !record.transferred_at ? {
      ...record,
      ...aiPrelearningEditDraft,
      title,
      source: aiPrelearningEditDraft.source.trim(),
      url: aiPrelearningEditDraft.url.trim(),
      note: aiPrelearningEditDraft.note.trim(),
      updated_at: nowStamp(),
    } : record));
    setEditingAiPrelearningId(null);
    setAiPrelearningEditDraft(createBlankAiPrelearningDraft());
  }

  function deleteAiPrelearning(recordId: string) {
    const record = activeData.aiPrelearningRecords.find((item) => item.id === recordId);
    if (!record || record.transferred_at || !window.confirm(`确定删除“${record.title}”吗？`)) return;
    replaceAiPrelearningRecords(activeData.aiPrelearningRecords.filter((item) => item.id !== recordId));
    if (editingAiPrelearningId === recordId) {
      setEditingAiPrelearningId(null);
      setAiPrelearningEditDraft(createBlankAiPrelearningDraft());
    }
  }

  function transferAiPrelearning(record: AiPrelearningRecord) {
    if (record.transferred_at) return;
    setAiLearningDraft({
      type: record.type,
      direction: record.direction,
      title: record.title,
      completed_on: dateKey(new Date()),
      source: record.source,
      url: record.url,
      takeaway: record.note,
    });
    setPendingAiPrelearningTransferId(record.id);
    setActiveView("aiLearning");
  }

  function addAiAnimeDrama(event: FormEvent) {
    event.preventDefault();
    const title = aiAnimeDramaDraft.title.trim();
    const recommendation = aiAnimeDramaDraft.recommendation.trim();
    const sequence = parseAiAnimeDramaSequence(aiAnimeDramaDraft.sequence);
    const rating = parseAiAnimeDramaRating(aiAnimeDramaDraft.rating);
    if (!title || !recommendation || sequence === null || rating === null) {
      window.alert("序号必须是正整数，并请选择评级");
      return;
    }
    if (activeData.aiAnimeDramas.some((record) => record.sequence === sequence)) {
      window.alert("序号已存在，请填写其他序号");
      return;
    }
    replaceAiAnimeDramas([
      createAiAnimeDrama(
        sequence,
        rating,
        title,
        aiAnimeDramaDraft.genre,
        aiAnimeDramaDraft.watched_on,
        aiAnimeDramaDraft.source,
        aiAnimeDramaDraft.url,
        recommendation,
      ),
      ...activeData.aiAnimeDramas,
    ]);
    setAiAnimeDramaDraft(createBlankAiAnimeDramaDraft());
  }

  function startAiAnimeDramaEdit(record: AiAnimeDramaRecord) {
    setEditingAiAnimeDramaId(record.id);
    setAiAnimeDramaEditDraft({
      sequence: record.sequence === null ? "" : String(record.sequence),
      rating: record.rating ?? "",
      title: record.title,
      genre: record.genre,
      watched_on: record.watched_on,
      source: record.source,
      url: record.url,
      recommendation: record.recommendation,
    });
  }

  function saveAiAnimeDramaEdit(recordId: string) {
    const title = aiAnimeDramaEditDraft.title.trim();
    const recommendation = aiAnimeDramaEditDraft.recommendation.trim();
    const sequence = parseAiAnimeDramaSequence(aiAnimeDramaEditDraft.sequence);
    const rating = parseAiAnimeDramaRating(aiAnimeDramaEditDraft.rating);
    if (!title || !recommendation || sequence === null) {
      window.alert("序号必须是正整数");
      return;
    }
    if (activeData.aiAnimeDramas.some((record) => record.id !== recordId && record.sequence === sequence)) {
      window.alert("序号已存在，请填写其他序号");
      return;
    }
    replaceAiAnimeDramas(activeData.aiAnimeDramas.map((record) => record.id === recordId ? {
      ...record,
      ...aiAnimeDramaEditDraft,
      sequence,
      rating,
      title,
      genre: aiAnimeDramaEditDraft.genre.trim(),
      source: aiAnimeDramaEditDraft.source.trim(),
      url: aiAnimeDramaEditDraft.url.trim(),
      recommendation,
      updated_at: nowStamp(),
    } : record));
    setEditingAiAnimeDramaId(null);
    setAiAnimeDramaEditDraft(createBlankAiAnimeDramaDraft());
  }

  function deleteAiAnimeDrama(recordId: string) {
    const record = activeData.aiAnimeDramas.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定删除“${record.title}”吗？`)) return;
    replaceAiAnimeDramas(activeData.aiAnimeDramas.filter((item) => item.id !== recordId));
    if (editingAiAnimeDramaId === recordId) {
      setEditingAiAnimeDramaId(null);
      setAiAnimeDramaEditDraft(createBlankAiAnimeDramaDraft());
    }
  }

  function addOnlineExperience(event: FormEvent) {
    event.preventDefault();
    const title = onlineExperienceDraft.title.trim();
    const content = onlineExperienceDraft.content.trim();
    const source = onlineExperienceDraft.source.trim();
    const category = onlineExperienceDraft.category.trim();
    if (!title || !content || !source || !category) return;
    replaceOnlineExperiences([
      createOnlineExperience(title, content, onlineExperienceDraft.scenario, source, onlineExperienceDraft.url, category),
      ...activeData.onlineExperiences,
    ]);
    setOnlineExperienceDraft(blankOnlineExperienceDraft);
  }

  function startOnlineExperienceEdit(record: OnlineExperienceRecord) {
    setEditingOnlineExperienceId(record.id);
    setOnlineExperienceEditDraft({
      title: record.title,
      content: record.content,
      scenario: record.scenario,
      source: record.source,
      url: record.url,
      category: record.category,
    });
  }

  function saveOnlineExperienceEdit(recordId: string) {
    const title = onlineExperienceEditDraft.title.trim();
    const content = onlineExperienceEditDraft.content.trim();
    const source = onlineExperienceEditDraft.source.trim();
    const category = onlineExperienceEditDraft.category.trim();
    if (!title || !content || !source || !category) return;
    replaceOnlineExperiences(activeData.onlineExperiences.map((record) => record.id === recordId ? {
      ...record,
      title,
      content,
      scenario: onlineExperienceEditDraft.scenario.trim(),
      source,
      url: onlineExperienceEditDraft.url.trim(),
      category,
    } : record));
    setEditingOnlineExperienceId(null);
    setOnlineExperienceEditDraft(blankOnlineExperienceDraft);
  }

  function toggleOnlineExperiencePinned(recordId: string) {
    replaceOnlineExperiences(activeData.onlineExperiences.map((record) => record.id === recordId ? { ...record, pinned: !record.pinned } : record));
  }

  function archiveOnlineExperience(recordId: string) {
    const record = activeData.onlineExperiences.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定归档网友经验“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceOnlineExperiences(activeData.onlineExperiences.map((item) => item.id === recordId ? { ...item, archived_at: nowStamp() } : item));
    if (editingOnlineExperienceId === recordId) {
      setEditingOnlineExperienceId(null);
      setOnlineExperienceEditDraft(blankOnlineExperienceDraft);
    }
  }

  function addPastMemory(event: FormEvent) {
    event.preventDefault();
    const title = pastMemoryDraft.title.trim();
    const content = pastMemoryDraft.content.trim();
    const lifeStage = pastMemoryDraft.life_stage.trim();
    if (!title || !content || !lifeStage) return;
    replacePastMemories([
      createPastMemory(title, content, lifeStage),
      ...activeData.pastMemories,
    ]);
    setPastMemoryDraft(blankPastMemoryDraft);
  }

  function startPastMemoryEdit(record: PastMemoryRecord) {
    setEditingPastMemoryId(record.id);
    setPastMemoryEditDraft({ title: record.title, content: record.content, life_stage: record.life_stage });
  }

  function savePastMemoryEdit(recordId: string) {
    const title = pastMemoryEditDraft.title.trim();
    const content = pastMemoryEditDraft.content.trim();
    const lifeStage = pastMemoryEditDraft.life_stage.trim();
    if (!title || !content || !lifeStage) return;
    replacePastMemories(activeData.pastMemories.map((record) => record.id === recordId ? {
      ...record,
      title,
      content,
      life_stage: lifeStage,
    } : record));
    setEditingPastMemoryId(null);
    setPastMemoryEditDraft(blankPastMemoryDraft);
  }

  function togglePastMemoryPinned(recordId: string) {
    replacePastMemories(activeData.pastMemories.map((record) => record.id === recordId ? { ...record, pinned: !record.pinned } : record));
  }

  function archivePastMemory(recordId: string) {
    const record = activeData.pastMemories.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定归档往事“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replacePastMemories(activeData.pastMemories.map((item) => item.id === recordId ? { ...item, archived_at: nowStamp() } : item));
    if (editingPastMemoryId === recordId) {
      setEditingPastMemoryId(null);
      setPastMemoryEditDraft(blankPastMemoryDraft);
    }
  }

  function addLifeExperience(event: FormEvent) {
    event.preventDefault();
    const draft = lifeExperienceDraft;
    if (!draft.title.trim() || !draft.content.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(draft.experienced_on)) return;
    replaceLifeExperiences([createLifeExperience(draft.title, draft.content, draft.experienced_on), ...activeData.lifeExperiences]);
    setLifeExperienceDraft({ ...blankLifeExperienceDraft, experienced_on: dateKey(new Date()) });
  }

  function startLifeExperienceEdit(record: LifeExperienceRecord) {
    setEditingLifeExperienceId(record.id);
    setLifeExperienceEditDraft({ title: record.title, content: record.content, experienced_on: record.experienced_on });
  }

  function saveLifeExperienceEdit(recordId: string) {
    const draft = lifeExperienceEditDraft;
    if (!draft.title.trim() || !draft.content.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(draft.experienced_on)) return;
    replaceLifeExperiences(activeData.lifeExperiences.map((record) => record.id === recordId ? {
      ...record,
      title: draft.title.trim(),
      content: draft.content.trim(),
      experienced_on: draft.experienced_on,
      updated_at: nowStamp(),
    } : record));
    setEditingLifeExperienceId(null);
    setLifeExperienceEditDraft(blankLifeExperienceDraft);
  }

  function deleteLifeExperience(recordId: string) {
    const record = activeData.lifeExperiences.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定删除人生经验“${record.title}”吗？`)) return;
    replaceLifeExperiences(activeData.lifeExperiences.filter((item) => item.id !== recordId));
  }

  function addAnnualPlan(event: FormEvent) {
    event.preventDefault();
    const sequence = parseAnnualPlanSequence(annualPlanDraft.sequence);
    const title = annualPlanDraft.title.trim();
    const category = annualPlanDraft.category.trim();
    const difficulty = annualPlanDraft.difficulty;
    const progress = parseAnnualPlanProgress(annualPlanDraft.progress);
    if (!isAnnualPlanYear(annualPlanYear)) {
      window.alert("请输入四位年份。");
      return;
    }
    if (sequence === null) {
      window.alert("序号必须是正整数。");
      return;
    }
    if (findAnnualPlanBySequence(annualPlansForYear, sequence)) {
      window.alert(`序号 #${sequence} 已被本年度其他目标占用。`);
      return;
    }
    if (!title || !category || !difficulty || progress === undefined) {
      window.alert("请填写目标、分类、难度和 0 到 100 的整数进度。");
      return;
    }
    replaceAnnualPlans(annualPlanYear, [createAnnualPlan(title, category, annualPlanDraft.description, progress, difficulty, sequence), ...annualPlansForYear]);
    setAnnualPlanDraft(blankAnnualPlanDraft);
  }

  function startAnnualPlanEdit(record: AnnualPlanRecord) {
    setEditingAnnualPlanId(record.id);
    setAnnualPlanEditDraft({ sequence: record.sequence === null ? "" : String(record.sequence), title: record.title, category: record.category, difficulty: record.difficulty ?? "", description: record.description, progress: String(record.progress) });
  }

  function saveAnnualPlanEdit(recordId: string) {
    const sequence = parseAnnualPlanSequence(annualPlanEditDraft.sequence);
    const title = annualPlanEditDraft.title.trim();
    const category = annualPlanEditDraft.category.trim();
    const difficulty = annualPlanEditDraft.difficulty;
    const progress = parseAnnualPlanProgress(annualPlanEditDraft.progress);
    if (sequence === null) {
      window.alert("序号必须是正整数。");
      return;
    }
    if (findAnnualPlanBySequence(annualPlansForYear, sequence, recordId)) {
      window.alert(`序号 #${sequence} 已被本年度其他目标占用。`);
      return;
    }
    if (!title || !category || !difficulty || progress === undefined) {
      window.alert("请填写目标、分类、难度和 0 到 100 的整数进度。");
      return;
    }
    replaceAnnualPlans(annualPlanYear, annualPlansForYear.map((record) => record.id === recordId ? {
      ...record,
      sequence,
      title,
      category,
      difficulty,
      description: annualPlanEditDraft.description.trim(),
      progress,
      updated_at: nowStamp(),
    } : record));
    setEditingAnnualPlanId(null);
    setAnnualPlanEditDraft(blankAnnualPlanDraft);
  }

  function archiveAnnualPlan(recordId: string) {
    const record = annualPlansForYear.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定归档年度目标“${record.title}”吗？归档目标仍会计入本年度统计。`)) return;
    replaceAnnualPlans(annualPlanYear, annualPlansForYear.map((item) => item.id === recordId ? { ...item, archived_at: nowStamp(), updated_at: nowStamp() } : item));
    if (editingAnnualPlanId === recordId) {
      setEditingAnnualPlanId(null);
      setAnnualPlanEditDraft(blankAnnualPlanDraft);
    }
  }

  function restoreAnnualPlan(recordId: string) {
    replaceAnnualPlans(annualPlanYear, annualPlansForYear.map((item) => item.id === recordId ? { ...item, archived_at: null, updated_at: nowStamp() } : item));
  }

  function addWardrobeItem(event: FormEvent) {
    event.preventDefault();
    const name = wardrobeDraft.name.trim();
    const category = wardrobeDraft.category.trim();
    const priceCents = parseWardrobePrice(wardrobeDraft.price);
    if (!name || !category || !wardrobeDraft.purchased_on) return;
    if (priceCents === undefined) {
      window.alert("购买价格最多保留两位小数。");
      return;
    }
    replaceWardrobeItems([
      createWardrobeItem(name, category, wardrobeDraft.purchased_on, priceCents, wardrobeDraft.source, wardrobeDraft.note),
      ...activeData.wardrobeItems,
    ]);
    setWardrobeDraft(createBlankWardrobeDraft());
  }

  function startWardrobeItemEdit(record: WardrobeItemRecord) {
    setEditingWardrobeItemId(record.id);
    setWardrobeEditDraft({
      name: record.name,
      category: record.category,
      purchased_on: record.purchased_on,
      price: record.price_cents === null ? "" : (record.price_cents / 100).toFixed(2),
      source: record.source,
      note: record.note,
    });
  }

  function saveWardrobeItemEdit(recordId: string) {
    const name = wardrobeEditDraft.name.trim();
    const category = wardrobeEditDraft.category.trim();
    const priceCents = parseWardrobePrice(wardrobeEditDraft.price);
    if (!name || !category || !wardrobeEditDraft.purchased_on) return;
    if (priceCents === undefined) {
      window.alert("购买价格最多保留两位小数。");
      return;
    }
    replaceWardrobeItems(activeData.wardrobeItems.map((record) => record.id === recordId ? {
      ...record,
      name,
      category,
      purchased_on: wardrobeEditDraft.purchased_on,
      price_cents: priceCents,
      source: wardrobeEditDraft.source.trim(),
      note: wardrobeEditDraft.note.trim(),
      updated_at: nowStamp(),
    } : record));
    setEditingWardrobeItemId(null);
    setWardrobeEditDraft(createBlankWardrobeDraft());
  }

  function archiveWardrobeItem(recordId: string) {
    const record = activeData.wardrobeItems.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定归档“${record.name}”吗？`)) return;
    const stamp = nowStamp();
    replaceWardrobeItems(activeData.wardrobeItems.map((item) => item.id === recordId ? { ...item, archived_at: stamp, updated_at: stamp } : item));
    if (editingWardrobeItemId === recordId) {
      setEditingWardrobeItemId(null);
      setWardrobeEditDraft(createBlankWardrobeDraft());
    }
  }

  function restoreWardrobeItem(recordId: string) {
    replaceWardrobeItems(activeData.wardrobeItems.map((item) => item.id === recordId ? { ...item, archived_at: null, updated_at: nowStamp() } : item));
  }

  function startRewardRuleEdit(rule: RewardRuleRecord) {
    setEditingRewardRuleId(rule.id);
    setRewardRuleEditDraft({
      sequence: rule.sequence === null ? "" : String(rule.sequence),
      name: rule.name,
      mode: rule.mode,
      period: rule.period ?? "daily",
      amount: rule.amount_cents === null ? "" : (rule.amount_cents / 100).toFixed(2),
      tiers: rule.mode === "tiered" ? rule.tiers.map((tier) => ({ name: tier.name, amount: (tier.amount_cents / 100).toFixed(2) })) : [{ name: "", amount: "" }, { name: "", amount: "" }],
      requires_content: rule.requires_content,
      description: rule.description,
    });
  }

  function saveRewardRule(ruleId: string) {
    const currentRule = activeData.rewardRules.find((rule) => rule.id === ruleId);
    if (!currentRule) return;
    const name = rewardRuleEditDraft.name.trim();
    const sequence = parseRewardRuleSequence(rewardRuleEditDraft.sequence);
    const values = parseRewardRuleValues(rewardRuleEditDraft);
    if (sequence === null) {
      window.alert("请填写唯一正整数序号。");
      return;
    }
    if (activeData.rewardRules.some((rule) => rule.id !== ruleId && rule.sequence === sequence)) {
      window.alert(`序号 #${sequence} 已被其他奖励规则占用。`);
      return;
    }
    if (!name || !values) {
      window.alert("请填写有效奖励金额；阶梯奖励至少需要两个金额递增的完整档位。");
      return;
    }
    if (currentRule.period === "weekly" && rewardRuleEditDraft.mode !== "tiered") {
      window.alert("每周阶梯奖励创建后不能改为固定奖励。");
      return;
    }
    const nextMode = currentRule.period === "weekly" ? "tiered" : rewardRuleEditDraft.mode;
    const nextRequiresContent = nextMode === "fixed" && rewardRuleEditDraft.requires_content;
    const nextPeriod = nextMode === "fixed" ? nextRequiresContent ? "instant" : "daily" : currentRule.period ?? rewardRuleEditDraft.period;
    replaceRewardRules(activeData.rewardRules.map((rule) => rule.id === ruleId ? {
      ...rule,
      sequence,
      name,
      mode: nextMode,
      period: nextPeriod,
      amount_cents: values.amountCents,
      tiers: values.tiers,
      requires_content: nextRequiresContent,
      description: rewardRuleEditDraft.description.trim(),
      updated_at: nowStamp(),
    } : rule));
    setEditingRewardRuleId(null);
    setRewardRuleEditDraft(createBlankRewardRuleDraft());
  }

  function toggleRewardRule(ruleId: string) {
    const toggled = toggleRewardRuleStatus(activeData.rewardRules, ruleId);
    replaceRewardRules(toggled.map((rule) => rule.id === ruleId ? { ...rule, updated_at: nowStamp() } : rule));
  }

  function reorderRewardRule(sourceId: string, targetId: string) {
    replaceRewardRules(reorderRewardRules(activeData.rewardRules, sourceId, targetId));
  }

  function claimReward(
    ruleId: string,
    tierIndex?: number,
    rewardDate?: string,
    content = "",
    contentTitle = "",
    contentType: OrganizedContentType | null = null,
    sourceUrl = "",
    pendingContentId?: string,
  ): boolean {
    const rule = activeData.rewardRules.find((item) => item.id === ruleId);
    if (!rule) return false;
    const now = new Date();
    const localDay = dateKey(now);
    const rewardDay = rewardDate ?? getRewardPeriodKey(rule, localDay);
    const rewardPeriod = getEffectiveRewardPeriod(rule);
    if (rule.requires_content && (!content.trim() || !contentTitle.trim())) {
      window.alert("请填写本次整理的视频或文章标题和内容。");
      return false;
    }
    const backfillAllowed = rewardPeriod === "weekly"
      ? isWeeklyRewardBackfillAllowed(rewardDay, localDay)
      : isRewardBackfillDateAllowed(rewardDay, localDay);
    if (rewardDate && !backfillAllowed) {
      window.alert(rewardPeriod === "weekly" ? "每周奖励只能补领上一完整自然周。" : "只能补领昨天至 7 天前的奖励。");
      return false;
    }
    const tier = rule.mode === "tiered" ? rule.tiers[tierIndex ?? -1] ?? null : null;
    if (!canClaimReward(rule, activeData.rewardClaims, rewardDay, tier)) {
      if (rule.active) window.alert(`${rewardDay} 已领取过相同或更高档位，不能重复领取、降档或跨模式升级。`);
      return false;
    }
    const result = applyRewardClaim(
      rule,
      activeData.rewardClaims,
      rewardDay,
      toLocalDateTime(now),
      tier,
      undefined,
      content,
      contentTitle,
      contentType,
      sourceUrl,
    );
    if (result) updateData((value) => ({
      ...value,
      rewardClaims: result.claims,
      pendingOrganizedContents: pendingContentId
        ? value.pendingOrganizedContents.filter((item) => item.id !== pendingContentId)
        : value.pendingOrganizedContents,
    }));
    return Boolean(result);
  }

  function deleteRewardClaim(claimId: string) {
    const claim = activeData.rewardClaims.find((item) => item.id === claimId);
    if (claim?.period === "instant") {
      window.alert("即时整理奖励需保留关联记录，可在“已整理文章&视频”中编辑标题和内容。");
      return;
    }
    if (!claim || !window.confirm(`确定删除“${claim.rule_name}”的这条领取记录吗？金额统计会同步回退。`)) return;
    updateData((value) => ({ ...value, rewardClaims: value.rewardClaims.filter((item) => item.id !== claimId) }));
  }

  function startOrganizedContentEdit(claim: RewardClaimRecord) {
    setEditingOrganizedContentId(claim.id);
    setOrganizedContentEditDraft({ title: claim.content_title, content: claim.content, source_url: claim.source_url });
  }

  function saveOrganizedContentEdit(claimId: string) {
    const title = organizedContentEditDraft.title.trim();
    const content = organizedContentEditDraft.content.trim();
    const claim = activeData.rewardClaims.find((item) => item.id === claimId && item.period === "instant");
    if (!claim || !title || !content) {
      window.alert("请填写整理标题和内容。");
      return;
    }
    updateData((value) => ({
      ...value,
      rewardClaims: value.rewardClaims.map((item) => item.id === claimId ? {
        ...item,
        content_title: title,
        content,
        source_url: organizedContentEditDraft.source_url.trim(),
      } : item),
    }));
    setEditingOrganizedContentId(null);
    setOrganizedContentEditDraft(blankOrganizedContentDraft);
  }

  function addPendingOrganizedContent(event: FormEvent) {
    event.preventDefault();
    const title = pendingOrganizedContentDraft.title.trim();
    if (!title) return;
    updateData((value) => ({
      ...value,
      pendingOrganizedContents: [
        createPendingOrganizedContent(title, pendingOrganizedContentDraft.content_type, pendingOrganizedContentDraft.source_url),
        ...value.pendingOrganizedContents,
      ],
    }));
    setPendingOrganizedContentDraft(blankPendingOrganizedContentDraft);
  }

  function startPendingOrganizedContentEdit(record: PendingOrganizedContentRecord) {
    setEditingPendingOrganizedContentId(record.id);
    setPendingOrganizedContentEditDraft({
      title: record.title,
      content_type: record.content_type,
      source_url: record.source_url,
    });
  }

  function savePendingOrganizedContentEdit(recordId: string) {
    const title = pendingOrganizedContentEditDraft.title.trim();
    if (!title) return;
    updateData((value) => ({
      ...value,
      pendingOrganizedContents: value.pendingOrganizedContents.map((record) => record.id === recordId ? {
        ...record,
        title,
        content_type: pendingOrganizedContentEditDraft.content_type,
        source_url: pendingOrganizedContentEditDraft.source_url.trim(),
        updated_at: nowStamp(),
      } : record),
    }));
    setEditingPendingOrganizedContentId(null);
    setPendingOrganizedContentEditDraft(blankPendingOrganizedContentDraft);
  }

  function deletePendingOrganizedContent(recordId: string) {
    const record = activeData.pendingOrganizedContents.find((item) => item.id === recordId);
    if (!record || !window.confirm(`确定删除待整理内容“${record.title}”吗？`)) return;
    updateData((value) => ({
      ...value,
      pendingOrganizedContents: value.pendingOrganizedContents.filter((item) => item.id !== recordId),
    }));
  }

  function claimPendingOrganizedContent(record: PendingOrganizedContentRecord, content: string, title: string): boolean {
    const rule = activeData.rewardRules.find((item) => item.name === ORGANIZED_CONTENT_REWARD_RULE_NAME);
    if (!rule || !rule.active || !rule.requires_content) {
      window.alert(`请先在“个人奖励”中启用“${ORGANIZED_CONTENT_REWARD_RULE_NAME}”规则。`);
      return false;
    }
    return claimReward(
      rule.id,
      undefined,
      undefined,
      content,
      title,
      record.content_type,
      record.source_url,
      record.id,
    );
  }

  function saveRewardExpense(expenseId: string | null, draft: RewardExpenseDraft): boolean {
    const purpose = draft.purpose.trim();
    const amountCents = parseRewardAmount(draft.amount);
    const date = fromDateKey(draft.consumed_on);
    if (!purpose || amountCents === null || dateKey(date) !== draft.consumed_on) {
      window.alert("请填写用途、有效的消费日期，以及大于 0 且最多两位小数的消费金额。");
      return false;
    }
    const stamp = nowStamp();
    updateData((value) => ({
      ...value,
      rewardExpenses: expenseId
        ? value.rewardExpenses.map((expense) => expense.id === expenseId ? {
          ...expense,
          purpose,
          amount_cents: amountCents,
          consumed_on: draft.consumed_on,
          note: draft.note.trim(),
          updated_at: stamp,
        } : expense)
        : [...value.rewardExpenses, {
          id: crypto.randomUUID(),
          purpose,
          amount_cents: amountCents,
          consumed_on: draft.consumed_on,
          note: draft.note.trim(),
          created_at: stamp,
          updated_at: stamp,
        }],
    }));
    return true;
  }

  function deleteRewardExpense(expenseId: string) {
    const expense = activeData.rewardExpenses.find((item) => item.id === expenseId);
    if (!expense || !window.confirm(`确定删除“${expense.purpose}”这条消费记录吗？已消费和可用余额会同步回退。`)) return;
    updateData((value) => ({ ...value, rewardExpenses: value.rewardExpenses.filter((item) => item.id !== expenseId) }));
  }

  function startBookEdit(book: BookRecord) {
    setEditingBookId(book.id);
    setBookEditDraft({ title: book.title, author: book.author, note: book.note, status: book.status });
  }

  function saveBookEdit(bookId: string) {
    const title = bookEditDraft.title.trim();
    if (!title) return;
    replaceBooks(activeData.books.map((book) => book.id === bookId ? {
      ...book,
      title,
      author: bookEditDraft.author.trim(),
      note: bookEditDraft.note.trim(),
      status: bookEditDraft.status,
      updated_at: nowStamp(),
    } : book));
    setEditingBookId(null);
    setBookEditDraft(blankBookDraft);
  }

  function startArgumentReflectionEdit(record: ArgumentReflectionRecord) {
    setEditingArgumentReflectionId(record.id);
    setArgumentReflectionEditDraft({
      topic: record.topic,
      occurred_at: record.occurred_at,
      content: record.content,
    });
  }

  function saveArgumentReflectionEdit(recordId: string) {
    const draft = argumentReflectionEditDraft;
    if (![draft.topic, draft.occurred_at, draft.content].every((value) => value.trim())) return;
    replaceArgumentReflections(activeData.argumentReflections.map((record) => record.id === recordId ? {
      ...record,
      topic: draft.topic.trim(),
      occurred_at: draft.occurred_at,
      content: draft.content.trim(),
    } : record));
    setEditingArgumentReflectionId(null);
    setArgumentReflectionEditDraft(createBlankArgumentReflectionDraft());
  }

  function archiveArgumentReflection(recordId: string) {
    const record = activeData.argumentReflections.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档复盘“${record.topic}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceArgumentReflections(activeData.argumentReflections.map((item) => item.id === recordId ? { ...item, archived_at: nowStamp() } : item));
    if (editingArgumentReflectionId === recordId) {
      setEditingArgumentReflectionId(null);
      setArgumentReflectionEditDraft(createBlankArgumentReflectionDraft());
    }
  }

  function startDivorcePlanEdit(record: DivorcePlanRecord) {
    setEditingDivorcePlanId(record.id);
    setDivorcePlanEditDraft({
      title: record.title,
      occurred_at: record.occurred_at,
      content: record.content,
    });
  }

  function saveDivorcePlanEdit(recordId: string) {
    const draft = divorcePlanEditDraft;
    if (![draft.title, draft.occurred_at, draft.content].every((value) => value.trim())) return;
    replaceDivorcePlans(activeData.divorcePlans.map((record) => record.id === recordId ? {
      ...record,
      title: draft.title.trim(),
      occurred_at: draft.occurred_at,
      content: draft.content.trim(),
    } : record));
    setEditingDivorcePlanId(null);
    setDivorcePlanEditDraft(createBlankDivorcePlanDraft());
  }

  function archiveDivorcePlan(recordId: string) {
    const record = activeData.divorcePlans.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档记录“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceDivorcePlans(activeData.divorcePlans.map((item) => item.id === recordId ? { ...item, archived_at: nowStamp() } : item));
    if (editingDivorcePlanId === recordId) {
      setEditingDivorcePlanId(null);
      setDivorcePlanEditDraft(createBlankDivorcePlanDraft());
    }
  }

  function addVideoInspiration(event: FormEvent) {
    event.preventDefault();
    const channel = videoInspirationDraft.channel.trim();
    const title = videoInspirationDraft.title.trim();
    if (!channel || !title) return;
    replaceVideoInspirations([
      createVideoInspiration(channel, title, videoInspirationDraft.content, videoInspirationDraft.url),
      ...activeData.videoInspirations,
    ]);
    setVideoInspirationDraft(blankVideoInspirationDraft);
  }

  function startVideoInspirationEdit(record: VideoInspirationRecord) {
    setEditingVideoInspirationId(record.id);
    setVideoInspirationEditDraft({
      channel: record.channel,
      title: record.title,
      content: record.content,
      url: record.url,
    });
  }

  function saveVideoInspirationEdit(recordId: string) {
    const channel = videoInspirationEditDraft.channel.trim();
    const title = videoInspirationEditDraft.title.trim();
    if (!channel || !title) return;
    replaceVideoInspirations(
      activeData.videoInspirations.map((record) =>
        record.id === recordId
          ? {
              ...record,
              channel,
              title,
              content: videoInspirationEditDraft.content.trim(),
              url: videoInspirationEditDraft.url.trim(),
            }
          : record,
      ),
    );
    setEditingVideoInspirationId(null);
    setVideoInspirationEditDraft(blankVideoInspirationDraft);
  }

  function toggleVideoInspirationPinned(recordId: string) {
    replaceVideoInspirations(
      activeData.videoInspirations.map((record) => (record.id === recordId ? { ...record, pinned: !record.pinned } : record)),
    );
  }

  function archiveVideoInspiration(recordId: string) {
    const record = activeData.videoInspirations.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档视频灵感“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceVideoInspirations(
      activeData.videoInspirations.map((item) => (item.id === recordId ? { ...item, archived_at: nowStamp() } : item)),
    );
    if (editingVideoInspirationId === recordId) {
      setEditingVideoInspirationId(null);
      setVideoInspirationEditDraft(blankVideoInspirationDraft);
    }
  }

  function addVideoNote(event: FormEvent) {
    event.preventDefault();
    const title = videoNoteDraft.title.trim();
    const quote = videoNoteDraft.quote.trim();
    const reflection = videoNoteDraft.reflection.trim();
    if (!title || (!quote && !reflection)) return;
    replaceVideoNotes([
      createVideoNote(title, quote, reflection, videoNoteDraft.source, videoNoteDraft.url),
      ...activeData.videoNotes,
    ]);
    setVideoNoteDraft(blankVideoNoteDraft);
  }

  function startVideoNoteEdit(record: VideoNoteRecord) {
    setEditingVideoNoteId(record.id);
    setVideoNoteEditDraft({
      title: record.title,
      quote: record.quote,
      reflection: record.reflection,
      source: record.source,
      url: record.url,
    });
  }

  function saveVideoNoteEdit(recordId: string) {
    const title = videoNoteEditDraft.title.trim();
    const quote = videoNoteEditDraft.quote.trim();
    const reflection = videoNoteEditDraft.reflection.trim();
    if (!title || (!quote && !reflection)) return;
    replaceVideoNotes(
      activeData.videoNotes.map((record) =>
        record.id === recordId
          ? {
              ...record,
              title,
              quote,
              reflection,
              source: videoNoteEditDraft.source.trim(),
              url: videoNoteEditDraft.url.trim(),
            }
          : record,
      ),
    );
    setEditingVideoNoteId(null);
    setVideoNoteEditDraft(blankVideoNoteDraft);
  }

  function toggleVideoNotePinned(recordId: string) {
    replaceVideoNotes(
      activeData.videoNotes.map((record) => (record.id === recordId ? { ...record, pinned: !record.pinned } : record)),
    );
  }

  function archiveVideoNote(recordId: string) {
    const record = activeData.videoNotes.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档刷视频随记“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceVideoNotes(
      activeData.videoNotes.map((item) => (item.id === recordId ? { ...item, archived_at: nowStamp() } : item)),
    );
    if (editingVideoNoteId === recordId) {
      setEditingVideoNoteId(null);
      setVideoNoteEditDraft(blankVideoNoteDraft);
    }
  }

  function addMetaLearningAbility(event: FormEvent) {
    event.preventDefault();
    const name = metaLearningDraft.name.trim();
    if (!name) return;
    replaceMetaLearningAbilities([
      createMetaLearningAbility(name, metaLearningDraft.summary, metaLearningDraft.usage, metaLearningDraft.mastery),
      ...activeData.metaLearningAbilities,
    ]);
    setMetaLearningDraft(blankMetaLearningDraft);
  }

  function startMetaLearningEdit(record: MetaLearningAbility) {
    setEditingMetaLearningId(record.id);
    setMetaLearningEditDraft({
      name: record.name,
      summary: record.summary,
      usage: record.usage,
      mastery: record.mastery,
    });
  }

  function saveMetaLearningEdit(recordId: string) {
    const name = metaLearningEditDraft.name.trim();
    if (!name) return;
    replaceMetaLearningAbilities(
      activeData.metaLearningAbilities.map((record) =>
        record.id === recordId
          ? {
              ...record,
              name,
              summary: metaLearningEditDraft.summary.trim(),
              usage: metaLearningEditDraft.usage.trim(),
              mastery: metaLearningEditDraft.mastery,
            }
          : record,
      ),
    );
    setEditingMetaLearningId(null);
    setMetaLearningEditDraft(blankMetaLearningDraft);
  }

  function archiveMetaLearningAbility(recordId: string) {
    const record = activeData.metaLearningAbilities.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档学习能力“${record.name}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceMetaLearningAbilities(
      activeData.metaLearningAbilities.map((item) => (item.id === recordId ? { ...item, archived_at: nowStamp() } : item)),
    );
    if (editingMetaLearningId === recordId) {
      setEditingMetaLearningId(null);
      setMetaLearningEditDraft(blankMetaLearningDraft);
    }
  }

  function addWorkExperience(event: FormEvent) {
    event.preventDefault();
    const title = workExperienceDraft.title.trim();
    const body = workExperienceDraft.body.trim();
    if (!title || !body) return;
    replaceWorkExperiences([createWorkExperience(title, body, workExperienceDraft.month), ...activeData.workExperiences]);
    setWorkExperienceDraft({ title: "", body: "", month: monthKey(new Date()) });
  }

  function startWorkExperienceEdit(record: WorkExperienceRecord) {
    setEditingWorkExperienceId(record.id);
    setWorkExperienceEditDraft({ title: record.title, body: record.body, month: record.month });
  }

  function saveWorkExperienceEdit(recordId: string) {
    const title = workExperienceEditDraft.title.trim();
    const body = workExperienceEditDraft.body.trim();
    if (!title || !body) return;
    replaceWorkExperiences(
      activeData.workExperiences.map((record) =>
        record.id === recordId ? { ...record, title, body, month: workExperienceEditDraft.month } : record,
      ),
    );
    setEditingWorkExperienceId(null);
    setWorkExperienceEditDraft({ title: "", body: "", month: monthKey(new Date()) });
  }

  function toggleWorkExperiencePinned(recordId: string) {
    replaceWorkExperiences(
      activeData.workExperiences.map((record) => (record.id === recordId ? { ...record, pinned: !record.pinned } : record)),
    );
  }

  function archiveWorkExperience(recordId: string) {
    const record = activeData.workExperiences.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档工作经验“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceWorkExperiences(activeData.workExperiences.map((item) => (item.id === recordId ? { ...item, archived_at: nowStamp() } : item)));
    if (editingWorkExperienceId === recordId) {
      setEditingWorkExperienceId(null);
      setWorkExperienceEditDraft({ title: "", body: "", month: monthKey(new Date()) });
    }
  }

  function addMarriagePrinciple(event: FormEvent) {
    event.preventDefault();
    const draft = marriagePrincipleDraft;
    if (![draft.category, draft.title, draft.content].every((value) => value.trim())) return;
    replaceMarriagePrinciples([
      createMarriagePrinciple(draft.category, draft.title, draft.content),
      ...activeData.marriagePrinciples,
    ]);
    setMarriagePrincipleDraft(blankMarriagePrincipleDraft);
  }

  function startMarriagePrincipleEdit(record: MarriagePrincipleRecord) {
    setEditingMarriagePrincipleId(record.id);
    setMarriagePrincipleEditDraft({ category: record.category, title: record.title, content: record.content });
  }

  function saveMarriagePrincipleEdit(recordId: string) {
    const draft = marriagePrincipleEditDraft;
    if (![draft.category, draft.title, draft.content].every((value) => value.trim())) return;
    replaceMarriagePrinciples(activeData.marriagePrinciples.map((record) => record.id === recordId ? {
      ...record,
      category: draft.category.trim(),
      title: draft.title.trim(),
      content: draft.content.trim(),
    } : record));
    setEditingMarriagePrincipleId(null);
    setMarriagePrincipleEditDraft(blankMarriagePrincipleDraft);
  }

  function toggleMarriagePrinciplePinned(recordId: string) {
    replaceMarriagePrinciples(activeData.marriagePrinciples.map((record) => (
      record.id === recordId ? { ...record, pinned: !record.pinned } : record
    )));
  }

  function archiveMarriagePrinciple(recordId: string) {
    const record = activeData.marriagePrinciples.find((item) => item.id === recordId);
    if (!record) return;
    if (!window.confirm(`确定归档婚姻准则“${record.title}”吗？归档后列表不再显示，但数据会保留。`)) return;
    replaceMarriagePrinciples(activeData.marriagePrinciples.map((item) => (
      item.id === recordId ? { ...item, archived_at: nowStamp() } : item
    )));
    if (editingMarriagePrincipleId === recordId) {
      setEditingMarriagePrincipleId(null);
      setMarriagePrincipleEditDraft(blankMarriagePrincipleDraft);
    }
  }

  function startDeliveryEdit(delivery: DeliveryRecord) {
    setEditingDeliveryId(delivery.id);
    setDeliveryEditDraft({ sequence: delivery.sequence === null ? "" : String(delivery.sequence), name: delivery.name, platform: delivery.platform, note: delivery.note, purchased_at: delivery.purchased_at });
  }

  function saveDeliveryEdit(deliveryId: string) {
    const name = deliveryEditDraft.name.trim();
    const platform = deliveryEditDraft.platform.trim();
    const sequenceText = deliveryEditDraft.sequence.trim();
    const sequence = sequenceText ? parseDeliverySequence(sequenceText) : null;
    if (!name || !platform) return;
    if (sequenceText && sequence === null) {
      window.alert("快递序号只能填写非 0 整数。");
      return;
    }
    if (sequence !== null) {
      const conflict = findDeliveryBySequence(allDeliveries, sequence, deliveryId);
      if (conflict) {
        window.alert(`序号 #${sequence} 已被快递“${conflict.name}”占用。`);
        return;
      }
    }
    replaceDeliveries(
      allDeliveries.map((delivery) =>
        delivery.id === deliveryId ? { ...delivery, sequence, name, platform, note: deliveryEditDraft.note.trim(), purchased_at: deliveryEditDraft.purchased_at } : delivery,
      ),
    );
    setEditingDeliveryId(null);
    setDeliveryEditDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
  }

  function deleteDelivery(deliveryId: string) {
    const delivery = allDeliveries.find((item) => item.id === deliveryId);
    if (!delivery) return;
    if (!window.confirm(`确定删除快递“${delivery.name}”吗？删除后可以用撤销恢复。`)) return;
    replaceDeliveries(
      allDeliveries.filter((item) => item.id !== deliveryId),
    );
    if (editingDeliveryId === deliveryId) {
      setEditingDeliveryId(null);
      setDeliveryEditDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
    }
  }

  function archiveDelivery(deliveryId: string) {
    const delivery = allDeliveries.find((item) => item.id === deliveryId);
    if (!delivery || delivery.status === "pending") return;
    if (!window.confirm(`确定归档快递“${delivery.name}”吗？归档后可在“已归档”中恢复。`)) return;
    replaceDeliveries(allDeliveries.map((item) => item.id === deliveryId ? { ...item, archived_at: nowStamp() } : item));
    if (editingDeliveryId === deliveryId) {
      setEditingDeliveryId(null);
      setDeliveryEditDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
    }
  }

  function restoreDelivery(deliveryId: string) {
    replaceDeliveries(allDeliveries.map((item) => item.id === deliveryId ? { ...item, archived_at: null } : item));
  }

  function toggleTask(taskId: string) {
    if (allTasks.some((task) => task.id === taskId && task.task_type === "wake_up")) return;
    replaceTasks(
      currentDay,
      allTasks.map((task) => {
        if (task.id !== taskId) return task;
        const done = task.status !== STATUS_DONE;
        return {
          ...task,
          status: done ? STATUS_DONE : STATUS_TODO,
          done_at: done ? nowStamp() : null,
        };
      }),
    );
    setSelectedId(taskId);
  }

  function toggleTodayTask(taskId: string) {
    if (todayTasks.some((task) => task.id === taskId && task.task_type === "wake_up")) return;
    replaceTasks(
      todayDay,
      todayTasks.map((task) => {
        if (task.id !== taskId) return task;
        const done = task.status !== STATUS_DONE;
        return {
          ...task,
          status: done ? STATUS_DONE : STATUS_TODO,
          done_at: done ? nowStamp() : null,
        };
      }),
    );
    setSelectedId(taskId);
  }

  function startTodayTask(taskId: string) {
    if (todayTasks.some((task) => task.id === taskId && task.task_type === "wake_up")) return;
    replaceTasks(
      todayDay,
      todayTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: STATUS_IN_PROGRESS,
              done_at: null,
            }
          : task,
      ),
    );
    setSelectedId(taskId);
  }

  function changeWakeUpOption(taskId: string, option: WakeUpOption | null) {
    updateData((value) => {
      const tasks = value.todos[currentDay] ?? [];
      return {
        ...value,
        todos: {
          ...value.todos,
          [currentDay]: tasks.map((task) => task.id === taskId ? setWakeUpOption(task, option, nowStamp()) : task),
        },
        habitChecks: syncWakeUpHabitCheck(value.habits, value.habitChecks, currentDay, todayDay, option),
      };
    });
    setSelectedId(taskId);
  }

  function saveTask(task: TodoTask) {
    if (!editingTask) return;
    const sourceDay = editingTask.day;
    const sourceTasks = activeData.todos[sourceDay] ?? [];
    replaceTasks(sourceDay, sourceTasks.map((item) => (item.id === task.id ? task : item)));
    setEditingTask(null);
  }

  function deleteTask(taskId: string) {
    const task = allTasks.find((item) => item.id === taskId);
    if (!task) return;
    if (!window.confirm(`确定删除“${task.text}”吗？删除后可以用撤销恢复。`)) return;
    replaceTasks(
      currentDay,
      allTasks.filter((task) => task.id !== taskId),
    );
    if (selectedId === taskId) setSelectedId(null);
  }

  function moveSelected(delta: number) {
    if (!selectedId) return;
    const next = moveDailyTaskWithinStatus(allTasks, selectedId, delta);
    if (next === allTasks) return;
    replaceTasks(currentDay, next);
  }

  function startTaskDrag(event: DragEvent<HTMLElement>, taskId: string) {
    if (!canDragTasks) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", taskId);
    setDraggedTaskId(taskId);
    setDragOverTaskId(null);
    setSelectedId(taskId);
  }

  function enterTaskDropTarget(taskId: string) {
    if (!canDragTasks || !draggedTaskId || !canReorderTaskPair(draggedTaskId, taskId)) {
      setDragOverTaskId(null);
      return;
    }
    setDragOverTaskId(taskId);
  }

  function hoverTaskDropTarget(event: DragEvent<HTMLElement>, taskId: string) {
    if (!canDragTasks || !draggedTaskId || !canReorderTaskPair(draggedTaskId, taskId)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDragOverTaskId(taskId);
  }

  function leaveTaskDropTarget(event: DragEvent<HTMLElement>, taskId: string) {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return;
    setDragOverTaskId((value) => (value === taskId ? null : value));
  }

  function dropTaskOnTarget(event: DragEvent<HTMLElement>, targetTaskId: string) {
    if (!canDragTasks) return;
    event.preventDefault();
    const sourceTaskId = draggedTaskId ?? event.dataTransfer.getData("text/plain");
    setDraggedTaskId(null);
    setDragOverTaskId(null);
    if (!sourceTaskId || !canReorderTaskPair(sourceTaskId, targetTaskId)) return;
    moveTaskBefore(sourceTaskId, targetTaskId);
  }

  function endTaskDrag() {
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  }

  function moveTaskBefore(sourceTaskId: string, targetTaskId: string) {
    const next = moveDailyTaskBeforeWithinStatus(allTasks, sourceTaskId, targetTaskId);
    if (next === allTasks) return;
    replaceTasks(currentDay, next);
    setSelectedId(sourceTaskId);
  }

  function canReorderTaskPair(sourceTaskId: string, targetTaskId: string): boolean {
    return canReorderDailyTasks(
      allTasks.find((task) => task.id === sourceTaskId),
      allTasks.find((task) => task.id === targetTaskId),
    );
  }

  function carryOver() {
    if (!data) return;
    const previousDay = dateKey(addDays(currentDate, -1));
    updateData((value) => carryOverUnfinishedTasks(value, previousDay, currentDay));
  }

  function applyTasksForDay(value: TodoData, day: string): TodoData {
    const withDefaults = applyDefaultTasks(value, day, defaultTasks);
    const today = dateKey(new Date());
    return day === today ? applyAutoCarryOverForDay(withDefaults, today) : withDefaults;
  }

  function clearDone() {
    const doneTasks = allTasks.filter((task) => task.status === STATUS_DONE);
    if (!doneTasks.length) return;
    if (!window.confirm(`确定清除 ${doneTasks.length} 个已完成事项吗？清除后可以用撤销恢复。`)) return;
    replaceTasks(
      currentDay,
      allTasks.filter((task) => task.status !== STATUS_DONE),
    );
  }

  function addTag(name: string, tone: TodoTag["tone"]) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const nextId = Math.max(0, ...tags.map((tag) => tag.id)) + 1;
    updatePrefs((value) => ({
      ...value,
      tags: [...value.tags, { id: nextId, name: trimmed, tone }],
    }));
  }

  function updateTag(updatedTag: TodoTag) {
    const name = updatedTag.name.trim() || "未命名";
    updatePrefs((value) => ({
      ...value,
      tags: value.tags.map((tag) => (tag.id === updatedTag.id ? { ...updatedTag, name } : tag)),
    }));
  }

  function deleteTag(tagId: TagId) {
    if (tagId === 0) return;
    const tag = tags.find((item) => item.id === tagId);
    if (!tag) return;
    if (!window.confirm(`确定删除标签“${tag.name}”吗？已有任务和默认任务会改为“未分类”。`)) return;
    updatePrefs((value) => ({
      ...value,
      tags: value.tags.filter((item) => item.id !== tagId),
      defaultTasks: value.defaultTasks.map((task) => (task.tag === tagId ? { ...task, tag: 0 } : task)),
    }));
    updateData((value) => ({
      ...value,
      todos: Object.fromEntries(
        Object.entries(value.todos).map(([day, tasks]) => [
          day,
          tasks.map((task) => (task.tag === tagId ? { ...task, tag: 0 } : task)),
        ]),
      ),
    }));
    setDraft((value) => (value.tag === tagId ? { ...value, tag: 0 } : value));
  }

  function addDeliveryPlatform(platform: string) {
    const trimmed = platform.trim();
    if (!trimmed || deliveryPlatforms.some((item) => item === trimmed)) return;
    updatePrefs((value) => ({ ...value, deliveryPlatforms: [...value.deliveryPlatforms, trimmed] }));
  }

  function updateDeliveryPlatform(index: number, platform: string) {
    const trimmed = platform.trim();
    if (!trimmed || deliveryPlatforms.some((item, itemIndex) => itemIndex !== index && item === trimmed)) return;
    updatePrefs((value) => ({
      ...value,
      deliveryPlatforms: value.deliveryPlatforms.map((item, itemIndex) => itemIndex === index ? trimmed : item),
    }));
  }

  function deleteDeliveryPlatform(index: number) {
    const platform = deliveryPlatforms[index];
    if (!platform || deliveryPlatforms.length <= 1) return;
    if (!window.confirm(`确定从可选平台中删除“${platform}”吗？已有快递记录不会受影响。`)) return;
    updatePrefs((value) => ({ ...value, deliveryPlatforms: value.deliveryPlatforms.filter((_, itemIndex) => itemIndex !== index) }));
  }

  function addDefaultTask(task: DefaultTask) {
    const text = task.text.trim();
    if (!text) return;
    const normalizedTask = { ...task, text };
    updatePrefs((value) => ({
      ...value,
      defaultTasks: [...value.defaultTasks, normalizedTask],
    }));
    updateData((value) => {
      const today = dateKey(new Date());
      const todayTasks = value.todos[today] ?? [];
      if (todayTasks.some((item) => item.text.trim() === text)) return value;
      return {
        ...value,
        todos: {
          ...value.todos,
          [today]: [
            ...todayTasks,
            createTask({
              text,
              tag: normalizedTask.tag,
              priority: normalizedTask.priority,
              is_must_do: false,
              status: STATUS_TODO,
              description: "",
              task_type: normalizedTask.task_type,
            }),
          ],
        },
      };
    });
  }

  function updateDefaultTask(index: number, task: DefaultTask) {
    updatePrefs((value) => ({
      ...value,
      defaultTasks: value.defaultTasks.map((item, itemIndex) =>
        itemIndex === index ? { ...task, text: task.text.trim() || item.text } : item,
      ),
    }));
  }

  function deleteDefaultTask(index: number) {
    updatePrefs((value) => ({
      ...value,
      defaultTasks: value.defaultTasks.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isFormField(event.target)) return;

      if (isUndoRedoShortcut(event)) {
        event.preventDefault();
        if (event.key.toLowerCase() === "z" && !event.shiftKey) {
          undoData();
        } else {
          redoData();
        }
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === "ArrowUp") {
        event.preventDefault();
        moveSelected(-1);
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === "ArrowDown") {
        event.preventDefault();
        moveSelected(1);
        return;
      }

      if (event.key === "Delete" && selectedId) {
        event.preventDefault();
        deleteTask(selectedId);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const tagCounts = useMemo(() => {
    const counts = new Map<TagFilter, number>([[-1, allTasks.length]]);
    for (const tag of tags) counts.set(tag.id, allTasks.filter((task) => task.tag === tag.id).length);
    return counts;
  }, [allTasks, tags]);

  const dailyHistoryEntries = useMemo(() => getDailyHistoryEntries(activeData), [activeData]);
  const monthlyHistoryEntries = useMemo(() => getMonthlyHistoryEntries(activeData), [activeData]);

  if (!authReady) {
    return <LoadingScreen />;
  }

  if (authenticationRequired && !authenticated) {
    return (
      <main className="app-shell login-shell">
        <form className="login-panel" onSubmit={handleLogin}>
          <div className="brand-mark">✓</div>
          <div className="eyebrow">私人工作台</div>
          <h1>登录每日待办</h1>
          <p>登录后可在电脑和手机上查看同一份数据。</p>
          <label>
            账户密码
            <input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} autoComplete="current-password" autoFocus required />
          </label>
          {loginError ? <p className="login-error" role="alert">{loginError}</p> : null}
          <button type="submit" disabled={loginSubmitting}>{loginSubmitting ? "正在登录…" : "登录"}</button>
        </form>
      </main>
    );
  }

  if (!storageReady || !data) {
    return <LoadingScreen />;
  }

  return (
    <main className="app-shell">
      <Sidebar
        activeView={activeView}
        dashboardCount={dashboardTasks.length + pendingDeliveryCount}
        dailyCount={todayTasks.length}
        monthlyCount={monthlyTasks.length}
        deliveryCount={deliveryTasks.length}
        frequentViews={frequentViews}
        onViewChange={changeView}
        onShowSettings={() => setShowSettings(true)}
        onLogout={authenticationRequired ? handleLogout : undefined}
      />

      <section className="workspace">
        <div className="workspace-global-actions">
          <BackgroundThemePicker
            backgroundTheme={backgroundTheme}
            onChange={(nextBackgroundTheme) => updatePrefs((value) => ({ ...value, backgroundTheme: nextBackgroundTheme }))}
          />
        </div>
        {activeView === "dashboard" ? (
          <DashboardPanel
            today={todayDate}
            saveStatus={projectSaveStatus}
            doneCount={todayDoneCount}
            totalCount={todayTasks.length}
            progress={todayProgress}
            inProgressCount={todayInProgressCount}
            totalDeliveryCount={deliveryTasks.length}
            pendingDeliveryCount={pendingDeliveryCount}
            openMonthlyCount={todayOpenMonthlyCount}
            habitDoneCount={todayHabitCompletion.done}
            habitTotalCount={todayHabitCompletion.total}
            tasks={dashboardTasks}
            tags={tags}
            onToggleTask={toggleTodayTask}
            onStartTask={startTodayTask}
            onOpenDaily={openTodayDaily}
            onOpenHabits={openTodayHabits}
            onNavigate={changeView}
            frequentViews={frequentViews}
            onToggleFrequent={toggleFrequentNavigationView}
          />
        ) : activeView === "habits" ? (
          <HabitPanel
            currentDate={habitDate}
            selectedDay={habitDay}
            todayDay={todayDay}
            canEditSelectedDate={canEditHabitDay}
            habits={habitViews}
            draft={habitDraft}
            editingHabitId={editingHabitId}
            editingDraft={habitEditDraft}
            saveStatus={projectSaveStatus}
            onSetDate={setHabitDate}
            onDraftChange={setHabitDraft}
            onAdd={addHabit}
            onToggle={toggleHabit}
            onStartEdit={startHabitEdit}
            onEditDraftChange={setHabitEditDraft}
            onSaveEdit={saveHabitEdit}
            onCancelEdit={() => {
              setEditingHabitId(null);
              setHabitEditDraft(blankHabitDraft);
            }}
            onArchive={deleteHabit}
          />
        ) : activeView === "daily" ? (
          <>
            <WorkspaceHeader
              currentDate={currentDate}
              theme={theme}
              onSetDate={setDay}
              onToggleTheme={() => updatePrefs((value) => ({ ...value, theme: theme === "dark" ? "light" : "dark" }))}
              onShowHistory={() => setShowDailyHistory(true)}
            />
            <SummaryBand doneCount={doneCount} total={allTasks.length} progress={progress} mustDoTotal={mustDoTotalCount} remainingMustDoCount={remainingMustDoCount} saveStatus={projectSaveStatus} />
            <WeeklyPanel
              weekRange={weekRange}
              tasks={weeklyTasks}
              draft={weeklyDraft}
              editingTaskId={editingWeeklyTaskId}
              editingText={weeklyEditText}
              onDraftChange={setWeeklyDraft}
              onAdd={addWeeklyTask}
              onToggle={toggleWeeklyTask}
              onStartEdit={startWeeklyEdit}
              onEditTextChange={setWeeklyEditText}
              onSaveEdit={saveWeeklyEdit}
              onCancelEdit={() => {
                setEditingWeeklyTaskId(null);
                setWeeklyEditText("");
              }}
              onDelete={deleteWeeklyTask}
            />
            <TaskComposer draft={draft} tags={tags} onDraftChange={setDraft} onSubmit={handleAdd} />
            <TaskToolbar
              filters={filters}
              canUndo={canUndo}
              canRedo={canRedo}
              onCarryOver={carryOver}
              onClearDone={clearDone}
              onUndo={undoData}
              onRedo={redoData}
              onFiltersChange={setFilters}
            />

            <section className="daily-task-board">
              <DailyCategoryPanel filters={filters} tags={tags} tagCounts={tagCounts} onTagChange={(tag) => setFilters({ ...filters, tag })} />
              <section className="task-list" aria-label="任务列表">
                {visibleTasks.length ? (
                  visibleTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      tags={tags}
                      selected={selectedId === task.id}
                      onSelect={() => setSelectedId(task.id)}
                      onToggle={() => toggleTask(task.id)}
                      onWakeUpOptionChange={(option) => changeWakeUpOption(task.id, option)}
                      onEdit={() => setEditingTask({ day: currentDay, task })}
                      onDelete={() => deleteTask(task.id)}
                      draggable={canDragTasks}
                      dragging={draggedTaskId === task.id}
                      dragOver={dragOverTaskId === task.id}
                      onDragStart={(event) => startTaskDrag(event, task.id)}
                      onDragEnter={() => enterTaskDropTarget(task.id)}
                      onDragOver={(event) => hoverTaskDropTarget(event, task.id)}
                      onDragLeave={(event) => leaveTaskDropTarget(event, task.id)}
                      onDrop={(event) => dropTaskOnTarget(event, task.id)}
                      onDragEnd={endTaskDrag}
                    />
                  ))
                ) : (
                  <div className="empty-state">
                    <strong>{allTasks.length ? "没有匹配的任务" : "今天还没有任务"}</strong>
                    <span>{allTasks.length ? "试试换个筛选条件或搜索词" : "从上面的输入框写下第一件事"}</span>
                  </div>
                )}
              </section>
            </section>

            <AwesomePanel
              records={awesomeRecords}
              draft={awesomeDraft}
              editingRecordId={editingAwesomeRecordId}
              editingText={awesomeEditText}
              onDraftChange={setAwesomeDraft}
              onAdd={addAwesomeRecord}
              onStartEdit={startAwesomeEdit}
              onEditTextChange={setAwesomeEditText}
              onSaveEdit={saveAwesomeEdit}
              onCancelEdit={() => {
                setEditingAwesomeRecordId(null);
                setAwesomeEditText("");
              }}
              onDelete={deleteAwesomeRecord}
            />
          </>
        ) : activeView === "monthly" ? (
          <MonthlyPanel
            currentDate={currentDate}
            monthValue={currentMonth}
            tasks={monthlyTasks}
            draft={monthlyDraft}
            editingTaskId={editingMonthlyTaskId}
            editingDraft={monthlyEditDraft}
            saveStatus={projectSaveStatus}
            onSetMonth={setMonth}
            onShowHistory={() => setShowMonthlyHistory(true)}
            onDraftChange={setMonthlyDraft}
            onAdd={addMonthlyTask}
            onToggle={toggleMonthlyTask}
            onStartEdit={startMonthlyEdit}
            onEditDraftChange={setMonthlyEditDraft}
            onSaveEdit={saveMonthlyEdit}
            onCancelEdit={() => {
              setEditingMonthlyTaskId(null);
              setMonthlyEditDraft({ text: "", description: "" });
            }}
            onDelete={deleteMonthlyTask}
          />
        ) : activeView === "annualPlan" ? (
          <AnnualPlanPanel
            year={annualPlanYear}
            records={visibleAnnualPlans}
            categories={annualPlanCategories}
            stats={annualPlanStats}
            draft={annualPlanDraft}
            query={annualPlanQuery}
            categoryFilter={annualPlanCategoryFilter}
            statusFilter={annualPlanStatusFilter}
            difficultyFilter={annualPlanDifficultyFilter}
            editingRecordId={editingAnnualPlanId}
            editingDraft={annualPlanEditDraft}
            saveStatus={projectSaveStatus}
            onYearChange={(year) => {
              setAnnualPlanYear(year);
              setAnnualPlanCategoryFilter("all");
              setAnnualPlanDifficultyFilter("all");
              setEditingAnnualPlanId(null);
              setAnnualPlanEditDraft(blankAnnualPlanDraft);
            }}
            onDraftChange={setAnnualPlanDraft}
            onAdd={addAnnualPlan}
            onQueryChange={setAnnualPlanQuery}
            onCategoryFilterChange={setAnnualPlanCategoryFilter}
            onStatusFilterChange={setAnnualPlanStatusFilter}
            onDifficultyFilterChange={setAnnualPlanDifficultyFilter}
            onStartEdit={startAnnualPlanEdit}
            onEditDraftChange={setAnnualPlanEditDraft}
            onSaveEdit={saveAnnualPlanEdit}
            onCancelEdit={() => { setEditingAnnualPlanId(null); setAnnualPlanEditDraft(blankAnnualPlanDraft); }}
            onArchive={archiveAnnualPlan}
            onRestore={restoreAnnualPlan}
          />
        ) : activeView === "inspiration" ? (
          <InspirationPanel
            records={visibleInspirations}
            draft={inspirationDraft}
            query={inspirationQuery}
            editingRecordId={editingInspirationId}
            editingDraft={inspirationEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setInspirationDraft}
            onAdd={addInspiration}
            onQueryChange={setInspirationQuery}
            onTogglePinned={toggleInspirationPinned}
            onStartEdit={startInspirationEdit}
            onEditDraftChange={setInspirationEditDraft}
            onSaveEdit={saveInspirationEdit}
            onCancelEdit={() => {
              setEditingInspirationId(null);
              setInspirationEditDraft({ title: "", body: "" });
            }}
            onArchive={archiveInspiration}
          />
        ) : activeView === "dailyReading" ? (
          <DailyReadingPanel
            records={visibleDailyReadings}
            totalCount={activeData.dailyReadings.filter((record) => !record.archived_at).length}
            draft={dailyReadingDraft}
            query={dailyReadingQuery}
            editingRecordId={editingDailyReadingId}
            editingDraft={dailyReadingEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setDailyReadingDraft}
            onAdd={addDailyReading}
            onQueryChange={setDailyReadingQuery}
            onStartEdit={startDailyReadingEdit}
            onEditDraftChange={setDailyReadingEditDraft}
            onSaveEdit={saveDailyReadingEdit}
            onCancelEdit={() => {
              setEditingDailyReadingId(null);
              setDailyReadingEditDraft({ title: "", body: "", source: "", sortOrder: "" });
            }}
            onArchive={archiveDailyReading}
          />
        ) : activeView === "books" ? (
          <BooksPanel
            books={visibleBooks}
            draft={bookDraft}
            query={bookQuery}
            statusFilter={bookStatusFilter}
            editingBookId={editingBookId}
            editingDraft={bookEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setBookDraft}
            onAdd={addBook}
            onQueryChange={setBookQuery}
            onStatusFilterChange={setBookStatusFilter}
            onStartEdit={startBookEdit}
            onEditDraftChange={setBookEditDraft}
            onSaveEdit={saveBookEdit}
            onCancelEdit={() => {
              setEditingBookId(null);
              setBookEditDraft(blankBookDraft);
            }}
          />
        ) : activeView === "argumentReflection" ? (
          <ArgumentReflectionPanel
            records={visibleArgumentReflections}
            draft={argumentReflectionDraft}
            query={argumentReflectionQuery}
            editingRecordId={editingArgumentReflectionId}
            editingDraft={argumentReflectionEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setArgumentReflectionDraft}
            onAdd={addArgumentReflection}
            onQueryChange={setArgumentReflectionQuery}
            onStartEdit={startArgumentReflectionEdit}
            onEditDraftChange={setArgumentReflectionEditDraft}
            onSaveEdit={saveArgumentReflectionEdit}
            onCancelEdit={() => {
              setEditingArgumentReflectionId(null);
              setArgumentReflectionEditDraft(createBlankArgumentReflectionDraft());
            }}
            onArchive={archiveArgumentReflection}
          />
        ) : activeView === "organizedContents" ? (
          <OrganizedContentsPanel
            records={visibleOrganizedContents}
            pendingRecords={activeData.pendingOrganizedContents}
            pendingDraft={pendingOrganizedContentDraft}
            editingPendingRecordId={editingPendingOrganizedContentId}
            editingPendingDraft={pendingOrganizedContentEditDraft}
            query={organizedContentQuery}
            editingRecordId={editingOrganizedContentId}
            editingDraft={organizedContentEditDraft}
            saveStatus={projectSaveStatus}
            onQueryChange={setOrganizedContentQuery}
            onStartEdit={startOrganizedContentEdit}
            onEditDraftChange={setOrganizedContentEditDraft}
            onSaveEdit={saveOrganizedContentEdit}
            onCancelEdit={() => { setEditingOrganizedContentId(null); setOrganizedContentEditDraft(blankOrganizedContentDraft); }}
            onPendingDraftChange={setPendingOrganizedContentDraft}
            onAddPending={addPendingOrganizedContent}
            onStartEditPending={startPendingOrganizedContentEdit}
            onPendingEditDraftChange={setPendingOrganizedContentEditDraft}
            onSavePendingEdit={savePendingOrganizedContentEdit}
            onCancelPendingEdit={() => {
              setEditingPendingOrganizedContentId(null);
              setPendingOrganizedContentEditDraft(blankPendingOrganizedContentDraft);
            }}
            onDeletePending={deletePendingOrganizedContent}
            onClaimPending={claimPendingOrganizedContent}
          />
        ) : activeView === "lifeExperience" ? (
          <LifeExperiencesPanel
            groups={lifeExperienceGroups}
            draft={lifeExperienceDraft}
            query={lifeExperienceQuery}
            editingRecordId={editingLifeExperienceId}
            editingDraft={lifeExperienceEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setLifeExperienceDraft}
            onAdd={addLifeExperience}
            onQueryChange={setLifeExperienceQuery}
            onStartEdit={startLifeExperienceEdit}
            onEditDraftChange={setLifeExperienceEditDraft}
            onSaveEdit={saveLifeExperienceEdit}
            onCancelEdit={() => { setEditingLifeExperienceId(null); setLifeExperienceEditDraft(blankLifeExperienceDraft); }}
            onDelete={deleteLifeExperience}
          />
        ) : activeView === "divorcePlan" ? (
          <DivorcePlanPanel
            records={visibleDivorcePlans}
            draft={divorcePlanDraft}
            query={divorcePlanQuery}
            editingRecordId={editingDivorcePlanId}
            editingDraft={divorcePlanEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setDivorcePlanDraft}
            onAdd={addDivorcePlan}
            onQueryChange={setDivorcePlanQuery}
            onStartEdit={startDivorcePlanEdit}
            onEditDraftChange={setDivorcePlanEditDraft}
            onSaveEdit={saveDivorcePlanEdit}
            onCancelEdit={() => {
              setEditingDivorcePlanId(null);
              setDivorcePlanEditDraft(createBlankDivorcePlanDraft());
            }}
            onArchive={archiveDivorcePlan}
          />
        ) : activeView === "videoInspiration" ? (
          <VideoInspirationPanel
            records={visibleVideoInspirations}
            channels={videoInspirationChannels}
            draft={videoInspirationDraft}
            query={videoInspirationQuery}
            channelFilter={videoInspirationChannelFilter}
            editingRecordId={editingVideoInspirationId}
            editingDraft={videoInspirationEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setVideoInspirationDraft}
            onAdd={addVideoInspiration}
            onQueryChange={setVideoInspirationQuery}
            onChannelFilterChange={setVideoInspirationChannelFilter}
            onTogglePinned={toggleVideoInspirationPinned}
            onStartEdit={startVideoInspirationEdit}
            onEditDraftChange={setVideoInspirationEditDraft}
            onSaveEdit={saveVideoInspirationEdit}
            onCancelEdit={() => {
              setEditingVideoInspirationId(null);
              setVideoInspirationEditDraft(blankVideoInspirationDraft);
            }}
            onArchive={archiveVideoInspiration}
          />
        ) : activeView === "videoNotes" ? (
          <VideoNotesPanel
            records={visibleVideoNotes}
            draft={videoNoteDraft}
            query={videoNoteQuery}
            editingRecordId={editingVideoNoteId}
            editingDraft={videoNoteEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setVideoNoteDraft}
            onAdd={addVideoNote}
            onQueryChange={setVideoNoteQuery}
            onTogglePinned={toggleVideoNotePinned}
            onStartEdit={startVideoNoteEdit}
            onEditDraftChange={setVideoNoteEditDraft}
            onSaveEdit={saveVideoNoteEdit}
            onCancelEdit={() => {
              setEditingVideoNoteId(null);
              setVideoNoteEditDraft(blankVideoNoteDraft);
            }}
            onArchive={archiveVideoNote}
          />
        ) : activeView === "metaLearning" ? (
          <MetaLearningPanel
            records={visibleMetaLearningAbilities}
            draft={metaLearningDraft}
            query={metaLearningQuery}
            masteryFilter={metaLearningMasteryFilter}
            editingRecordId={editingMetaLearningId}
            editingDraft={metaLearningEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setMetaLearningDraft}
            onAdd={addMetaLearningAbility}
            onQueryChange={setMetaLearningQuery}
            onMasteryFilterChange={setMetaLearningMasteryFilter}
            onStartEdit={startMetaLearningEdit}
            onEditDraftChange={setMetaLearningEditDraft}
            onSaveEdit={saveMetaLearningEdit}
            onCancelEdit={() => {
              setEditingMetaLearningId(null);
              setMetaLearningEditDraft(blankMetaLearningDraft);
            }}
            onArchive={archiveMetaLearningAbility}
          />
        ) : activeView === "workExperience" ? (
          <WorkExperiencePanel
            records={visibleWorkExperiences}
            months={workExperienceMonths}
            draft={workExperienceDraft}
            query={workExperienceQuery}
            monthFilter={workExperienceMonthFilter}
            editingRecordId={editingWorkExperienceId}
            editingDraft={workExperienceEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setWorkExperienceDraft}
            onAdd={addWorkExperience}
            onQueryChange={setWorkExperienceQuery}
            onMonthFilterChange={setWorkExperienceMonthFilter}
            onTogglePinned={toggleWorkExperiencePinned}
            onStartEdit={startWorkExperienceEdit}
            onEditDraftChange={setWorkExperienceEditDraft}
            onSaveEdit={saveWorkExperienceEdit}
            onCancelEdit={() => {
              setEditingWorkExperienceId(null);
              setWorkExperienceEditDraft({ title: "", body: "", month: monthKey(new Date()) });
            }}
            onArchive={archiveWorkExperience}
          />
        ) : activeView === "marriagePrinciples" ? (
          <MarriagePrinciplesPanel
            records={visibleMarriagePrinciples}
            categories={marriagePrincipleCategories}
            draft={marriagePrincipleDraft}
            query={marriagePrincipleQuery}
            categoryFilter={marriagePrincipleCategoryFilter}
            editingRecordId={editingMarriagePrincipleId}
            editingDraft={marriagePrincipleEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setMarriagePrincipleDraft}
            onAdd={addMarriagePrinciple}
            onQueryChange={setMarriagePrincipleQuery}
            onCategoryFilterChange={setMarriagePrincipleCategoryFilter}
            onTogglePinned={toggleMarriagePrinciplePinned}
            onStartEdit={startMarriagePrincipleEdit}
            onEditDraftChange={setMarriagePrincipleEditDraft}
            onSaveEdit={saveMarriagePrincipleEdit}
            onCancelEdit={() => {
              setEditingMarriagePrincipleId(null);
              setMarriagePrincipleEditDraft(blankMarriagePrincipleDraft);
            }}
            onArchive={archiveMarriagePrinciple}
          />
        ) : activeView === "kindnessRecords" ? (
          <KindnessRecordsPanel
            records={visibleKindnessRecords}
            totalCount={activeData.kindnessRecords.length}
            draft={kindnessDraft}
            query={kindnessQuery}
            startDate={kindnessStartDate}
            endDate={kindnessEndDate}
            editingRecordId={editingKindnessId}
            editingDraft={kindnessEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setKindnessDraft}
            onAdd={addKindnessRecord}
            onQueryChange={setKindnessQuery}
            onStartDateChange={setKindnessStartDate}
            onEndDateChange={setKindnessEndDate}
            onStartEdit={startKindnessEdit}
            onEditDraftChange={setKindnessEditDraft}
            onSaveEdit={saveKindnessEdit}
            onCancelEdit={() => {
              setEditingKindnessId(null);
              setKindnessEditDraft(createBlankKindnessDraft());
            }}
          />
        ) : activeView === "studyGrowth" ? (
          <StudyGrowthPanel
            records={visibleStudyGrowthRecords}
            totalCount={studyGrowthTypeCount}
            activeType={studyGrowthType}
            draft={studyGrowthDraft}
            query={studyGrowthQuery}
            editingRecordId={editingStudyGrowthId}
            editingDraft={studyGrowthEditDraft}
            saveStatus={projectSaveStatus}
            onTypeChange={changeStudyGrowthType}
            onDraftChange={setStudyGrowthDraft}
            onAdd={addStudyGrowthRecord}
            onQueryChange={setStudyGrowthQuery}
            onStartEdit={startStudyGrowthEdit}
            onEditDraftChange={setStudyGrowthEditDraft}
            onSaveEdit={saveStudyGrowthEdit}
            onCancelEdit={() => {
              setEditingStudyGrowthId(null);
              setStudyGrowthEditDraft({ ...blankStudyGrowthEditDraft, type: studyGrowthType });
            }}
          />
        ) : activeView === "skincare" ? (
          <SkincarePanel
            products={visibleSkincareProducts}
            totalCount={activeData.skincareProducts.length}
            categories={skincareCategories}
            draft={skincareDraft}
            query={skincareQuery}
            categoryFilter={skincareCategoryFilter}
            editingProductId={editingSkincareId}
            editingDraft={skincareEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setSkincareDraft}
            onAdd={addSkincareProduct}
            onQueryChange={setSkincareQuery}
            onCategoryFilterChange={setSkincareCategoryFilter}
            onAddCategory={addSkincareCategory}
            onRenameCategory={renameSkincareCategory}
            onDeleteCategory={deleteSkincareCategory}
            onMoveCategory={moveSkincareCategoryItem}
            onStartEdit={startSkincareEdit}
            onEditDraftChange={setSkincareEditDraft}
            onSaveEdit={saveSkincareEdit}
            onCancelEdit={() => { setEditingSkincareId(null); setSkincareEditDraft(blankSkincareDraft); }}
          />
        ) : activeView === "reward" ? (
          <RewardPanel
            rules={rewardRulePagination.rules}
            claims={visibleRewardClaims}
            allClaims={activeData.rewardClaims}
            claimMonths={rewardClaimMonths}
            currentClaims={currentRewardClaims}
            todayDay={todayDay}
            monthRewardCents={rewardTotals.monthCents}
            totalRewardCents={rewardTotals.totalCents}
            expenses={visibleRewardExpenses}
            totalExpenseCents={rewardExpenseTotalCents}
            ruleDraft={rewardRuleDraft}
            ruleQuery={rewardRuleQuery}
            ruleStatusFilter={rewardRuleStatusFilter}
            rulePage={rewardRulePagination.page}
            rulePageCount={rewardRulePagination.pageCount}
            editingRuleId={editingRewardRuleId}
            editingDraft={rewardRuleEditDraft}
            claimQuery={rewardClaimQuery}
            claimMonthFilter={rewardClaimMonthFilter}
            saveStatus={projectSaveStatus}
            onRuleDraftChange={setRewardRuleDraft}
            onAddRule={addRewardRule}
            onRuleQueryChange={changeRewardRuleQuery}
            onRuleStatusFilterChange={changeRewardRuleStatusFilter}
            onRulePageChange={setRewardRulePage}
            onStartEditRule={startRewardRuleEdit}
            onEditDraftChange={setRewardRuleEditDraft}
            onSaveRule={saveRewardRule}
            onCancelEdit={() => { setEditingRewardRuleId(null); setRewardRuleEditDraft(createBlankRewardRuleDraft()); }}
            onToggleRule={toggleRewardRule}
            onReorderRule={reorderRewardRule}
            onClaim={claimReward}
            onClaimQueryChange={setRewardClaimQuery}
            onClaimMonthFilterChange={setRewardClaimMonthFilter}
            onDeleteClaim={deleteRewardClaim}
            onSaveExpense={saveRewardExpense}
            onDeleteExpense={deleteRewardExpense}
          />
        ) : activeView === "aiLearning" ? (
          <AiLearningPanel
            records={visibleAiLearnedContents}
            totalCount={activeData.aiLearnedContents.length}
            stats={aiLearnedContentStats}
            months={aiLearnedContentMonths}
            draft={aiLearningDraft}
            query={aiLearningQuery}
            typeFilter={aiLearningTypeFilter}
            directionFilter={aiLearningDirectionFilter}
            monthFilter={aiLearningMonthFilter}
            editingRecordId={editingAiLearningId}
            editingDraft={aiLearningEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setAiLearningDraft}
            onAdd={addAiLearning}
            onQueryChange={setAiLearningQuery}
            onTypeFilterChange={setAiLearningTypeFilter}
            onDirectionFilterChange={setAiLearningDirectionFilter}
            onMonthFilterChange={setAiLearningMonthFilter}
            onStartEdit={startAiLearningEdit}
            onEditDraftChange={setAiLearningEditDraft}
            onSaveEdit={saveAiLearningEdit}
            onCancelEdit={() => { setEditingAiLearningId(null); setAiLearningEditDraft(createBlankAiLearningDraft()); }}
            onDelete={deleteAiLearning}
            transferSourceTitle={pendingAiPrelearningTransferId ? activeData.aiPrelearningRecords.find((record) => record.id === pendingAiPrelearningTransferId)?.title ?? null : null}
            onCancelTransfer={() => setPendingAiPrelearningTransferId(null)}
          />
        ) : activeView === "aiPrelearning" ? (
          <AiPrelearningPanel
            records={visibleAiPrelearningRecords}
            totalCount={activeData.aiPrelearningRecords.length}
            stats={aiPrelearningStats}
            draft={aiPrelearningDraft}
            query={aiPrelearningQuery}
            typeFilter={aiPrelearningTypeFilter}
            directionFilter={aiPrelearningDirectionFilter}
            priorityFilter={aiPrelearningPriorityFilter}
            statusFilter={aiPrelearningStatusFilter}
            editingRecordId={editingAiPrelearningId}
            editingDraft={aiPrelearningEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setAiPrelearningDraft}
            onAdd={addAiPrelearning}
            onQueryChange={setAiPrelearningQuery}
            onTypeFilterChange={setAiPrelearningTypeFilter}
            onDirectionFilterChange={setAiPrelearningDirectionFilter}
            onPriorityFilterChange={setAiPrelearningPriorityFilter}
            onStatusFilterChange={setAiPrelearningStatusFilter}
            onStartEdit={startAiPrelearningEdit}
            onEditDraftChange={setAiPrelearningEditDraft}
            onSaveEdit={saveAiPrelearningEdit}
            onCancelEdit={() => { setEditingAiPrelearningId(null); setAiPrelearningEditDraft(createBlankAiPrelearningDraft()); }}
            onDelete={deleteAiPrelearning}
            onTransfer={transferAiPrelearning}
          />
        ) : activeView === "aiAnimeDramas" ? (
          <AiAnimeDramaPanel
            records={visibleAiAnimeDramas}
            totalCount={activeData.aiAnimeDramas.length}
            genres={aiAnimeDramaGenres}
            draft={aiAnimeDramaDraft}
            query={aiAnimeDramaQuery}
            genreFilter={aiAnimeDramaGenreFilter}
            ratingFilter={aiAnimeDramaRatingFilter}
            editingRecordId={editingAiAnimeDramaId}
            editingDraft={aiAnimeDramaEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setAiAnimeDramaDraft}
            onAdd={addAiAnimeDrama}
            onQueryChange={setAiAnimeDramaQuery}
            onGenreFilterChange={setAiAnimeDramaGenreFilter}
            onRatingFilterChange={setAiAnimeDramaRatingFilter}
            onStartEdit={startAiAnimeDramaEdit}
            onEditDraftChange={setAiAnimeDramaEditDraft}
            onSaveEdit={saveAiAnimeDramaEdit}
            onCancelEdit={() => { setEditingAiAnimeDramaId(null); setAiAnimeDramaEditDraft(createBlankAiAnimeDramaDraft()); }}
            onDelete={deleteAiAnimeDrama}
          />
        ) : activeView === "learnedContents" ? (
          <LearnedContentsPanel
            records={visibleLearnedContents}
            totalCount={activeData.learnedContents.length}
            stats={learnedContentStats}
            months={learnedContentMonths}
            draft={learnedContentDraft}
            query={learnedContentQuery}
            typeFilter={learnedContentTypeFilter}
            monthFilter={learnedContentMonthFilter}
            editingRecordId={editingLearnedContentId}
            editingDraft={learnedContentEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setLearnedContentDraft}
            onAdd={addLearnedContent}
            onQueryChange={setLearnedContentQuery}
            onTypeFilterChange={setLearnedContentTypeFilter}
            onMonthFilterChange={setLearnedContentMonthFilter}
            onStartEdit={startLearnedContentEdit}
            onEditDraftChange={setLearnedContentEditDraft}
            onSaveEdit={saveLearnedContentEdit}
            onCancelEdit={() => { setEditingLearnedContentId(null); setLearnedContentEditDraft(createBlankLearnedContentDraft()); }}
            onDelete={deleteLearnedContent}
          />
        ) : activeView === "onlineExperiences" ? (
          <OnlineExperiencePanel
            records={visibleOnlineExperiences}
            categories={onlineExperienceCategories}
            sources={onlineExperienceSources}
            stats={onlineExperienceStats}
            draft={onlineExperienceDraft}
            query={onlineExperienceQuery}
            categoryFilter={onlineExperienceCategoryFilter}
            sourceFilter={onlineExperienceSourceFilter}
            editingRecordId={editingOnlineExperienceId}
            editingDraft={onlineExperienceEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setOnlineExperienceDraft}
            onAdd={addOnlineExperience}
            onQueryChange={setOnlineExperienceQuery}
            onCategoryFilterChange={setOnlineExperienceCategoryFilter}
            onSourceFilterChange={setOnlineExperienceSourceFilter}
            onTogglePinned={toggleOnlineExperiencePinned}
            onStartEdit={startOnlineExperienceEdit}
            onEditDraftChange={setOnlineExperienceEditDraft}
            onSaveEdit={saveOnlineExperienceEdit}
            onCancelEdit={() => { setEditingOnlineExperienceId(null); setOnlineExperienceEditDraft(blankOnlineExperienceDraft); }}
            onArchive={archiveOnlineExperience}
          />
        ) : activeView === "wardrobe" ? (
          <WardrobePanel
            records={visibleWardrobeItems}
            archivedRecords={archivedWardrobeItems}
            totalCount={activeData.wardrobeItems.filter((item) => !item.archived_at).length}
            tab={wardrobeTab}
            draft={wardrobeDraft}
            query={wardrobeQuery}
            categoryFilter={wardrobeCategoryFilter}
            monthFilter={wardrobeMonthFilter}
            categories={wardrobeCategories}
            months={wardrobeMonths}
            editingRecordId={editingWardrobeItemId}
            editingDraft={wardrobeEditDraft}
            saveStatus={projectSaveStatus}
            onTabChange={setWardrobeTab}
            onDraftChange={setWardrobeDraft}
            onAdd={addWardrobeItem}
            onQueryChange={setWardrobeQuery}
            onCategoryFilterChange={setWardrobeCategoryFilter}
            onMonthFilterChange={setWardrobeMonthFilter}
            onStartEdit={startWardrobeItemEdit}
            onEditDraftChange={setWardrobeEditDraft}
            onSaveEdit={saveWardrobeItemEdit}
            onCancelEdit={() => { setEditingWardrobeItemId(null); setWardrobeEditDraft(createBlankWardrobeDraft()); }}
            onArchive={archiveWardrobeItem}
            onRestore={restoreWardrobeItem}
          />
        ) : activeView === "pastMemories" ? (
          <PastMemoriesPanel
            groups={pastMemoryGroups}
            stages={pastMemoryStages}
            draft={pastMemoryDraft}
            query={pastMemoryQuery}
            stageFilter={pastMemoryStageFilter}
            editingRecordId={editingPastMemoryId}
            editingDraft={pastMemoryEditDraft}
            saveStatus={projectSaveStatus}
            onDraftChange={setPastMemoryDraft}
            onAdd={addPastMemory}
            onQueryChange={setPastMemoryQuery}
            onStageFilterChange={setPastMemoryStageFilter}
            onTogglePinned={togglePastMemoryPinned}
            onStartEdit={startPastMemoryEdit}
            onEditDraftChange={setPastMemoryEditDraft}
            onSaveEdit={savePastMemoryEdit}
            onCancelEdit={() => { setEditingPastMemoryId(null); setPastMemoryEditDraft(blankPastMemoryDraft); }}
            onArchive={archivePastMemory}
          />
        ) : (
          <DeliveryPanel
            tasks={deliveryTasks}
            deliveryColumns={deliveryStatusColumns}
            archivedTasks={archivedDeliveries}
            archivedTotalCount={allDeliveries.filter((delivery) => Boolean(delivery.archived_at)).length}
            tab={deliveryTab}
            query={deliveryQuery}
            draft={deliveryDraft}
            editingTaskId={editingDeliveryId}
            editingDraft={deliveryEditDraft}
            platforms={deliveryPlatforms}
            saveStatus={projectSaveStatus}
            onTabChange={setDeliveryTab}
            onQueryChange={setDeliveryQuery}
            onDraftChange={setDeliveryDraft}
            onAdd={addDelivery}
            onStatusChange={changeDeliveryStatus}
            onStartEdit={startDeliveryEdit}
            onEditDraftChange={setDeliveryEditDraft}
            onSaveEdit={saveDeliveryEdit}
            onCancelEdit={() => {
              setEditingDeliveryId(null);
              setDeliveryEditDraft({ sequence: "", name: "", platform: "", note: "", purchased_at: "" });
            }}
            onDelete={deleteDelivery}
            onArchive={archiveDelivery}
            onRestore={restoreDelivery}
          />
        )}
      </section>

      {editingTask && <EditDialog task={editingTask.task} tags={tags} onClose={() => setEditingTask(null)} onSave={saveTask} />}
      {showDailyHistory && (
        <HistoryDialog
          title="每日历史查询"
          emptyTitle="还没有每日历史记录"
          emptyText="添加每日待办或真棒记录后，这里会出现历史日期"
          dailyEntries={dailyHistoryEntries}
          dailyData={activeData}
          initialDailyDay={currentDay}
          onClose={() => setShowDailyHistory(false)}
          onDailyJump={(day) => {
            setDay(fromDateKey(day));
            setShowDailyHistory(false);
          }}
        />
      )}
      {showMonthlyHistory && (
        <HistoryDialog
          title="每月历史查询"
          emptyTitle="还没有每月历史记录"
          emptyText="添加每月待办后，这里会出现历史月份"
          monthlyEntries={monthlyHistoryEntries}
          onClose={() => setShowMonthlyHistory(false)}
          onMonthlyJump={(month) => {
            setMonth(fromMonthKey(month));
            setShowMonthlyHistory(false);
          }}
        />
      )}
      {showSettings && (
        <SettingsDialog
          tags={tags}
          defaultTasks={defaultTasks}
          deliveryPlatforms={deliveryPlatforms}
          onClose={() => setShowSettings(false)}
          onAddTag={addTag}
          onUpdateTag={updateTag}
          onDeleteTag={deleteTag}
          onAddDefaultTask={addDefaultTask}
          onUpdateDefaultTask={updateDefaultTask}
          onDeleteDefaultTask={deleteDefaultTask}
          onAddDeliveryPlatform={addDeliveryPlatform}
          onUpdateDeliveryPlatform={updateDeliveryPlatform}
          onDeleteDeliveryPlatform={deleteDeliveryPlatform}
        />
      )}
    </main>
  );
}

const emptyData: TodoData = {
  version: DATA_VERSION,
  todos: {},
  weeklyTodos: {},
  awesomeRecords: {},
  monthlyTodos: {},
  deliveries: [],
  habits: [],
  habitChecks: {},
  inspirations: [],
  metaLearningAbilities: [],
  videoInspirations: [],
  videoNotes: [],
  workExperiences: [],
  marriagePrinciples: [],
  dailyReadings: [],
  argumentReflections: [],
  divorcePlans: [],
  books: [],
  kindnessRecords: [],
  studyGrowthRecords: [],
  skincareCategories: [],
  skincareProducts: [],
  rewardRules: [],
  rewardClaims: [],
  rewardExpenses: [],
  pendingOrganizedContents: [],
  learnedContents: [],
  aiLearnedContents: [],
  aiPrelearningRecords: [],
  aiAnimeDramas: [],
  onlineExperiences: [],
  wardrobeItems: [],
  pastMemories: [],
  lifeExperiences: [],
  annualPlans: {},
  default_applied: [],
  auto_carry_applied: [],
};

function parseAiAnimeDramaSequence(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value.trim())) return null;
  const sequence = Number(value);
  return Number.isSafeInteger(sequence) ? sequence : null;
}

function isAnnualPlanYear(value: string): boolean {
  return /^\d{4}$/.test(value);
}

function parseAnnualPlanSequence(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value.trim())) return null;
  const sequence = Number(value);
  return Number.isSafeInteger(sequence) ? sequence : null;
}

function parseAnnualPlanProgress(value: string): number | undefined {
  if (!/^\d{1,3}$/.test(value.trim())) return undefined;
  const progress = Number(value);
  return Number.isInteger(progress) && progress >= 0 && progress <= 100 ? progress : undefined;
}

function parseRewardRuleSequence(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value.trim())) return null;
  const sequence = Number(value);
  return Number.isSafeInteger(sequence) ? sequence : null;
}

function parseAiAnimeDramaRating(value: AiAnimeDramaRating | ""): AiAnimeDramaRating | null {
  return value === "SSS" || value === "SS" || value === "S" ? value : null;
}

function parseWardrobePrice(value: string): number | null | undefined {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return undefined;
  const cents = Math.round(Number(trimmed) * 100);
  return Number.isSafeInteger(cents) ? cents : undefined;
}

function parseRewardAmount(value: string): number | null {
  const normalized = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const cents = Math.round(Number(normalized) * 100);
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

function parseRewardRuleValues(draft: RewardRuleDraft): { amountCents: number | null; tiers: RewardTier[] } | null {
  if (draft.mode === "fixed") {
    const amountCents = parseRewardAmount(draft.amount);
    return amountCents === null ? null : { amountCents, tiers: [] };
  }
  if (draft.tiers.length < 2) return null;
  const tiers = draft.tiers.map((tier) => ({ name: tier.name.trim(), amount_cents: parseRewardAmount(tier.amount) }));
  if (tiers.some((tier) => !tier.name || tier.amount_cents === null)) return null;
  const normalized = tiers as RewardTier[];
  if (normalized.some((tier, index) => index > 0 && tier.amount_cents <= normalized[index - 1].amount_cents)) return null;
  return { amountCents: null, tiers: normalized };
}

function matchesFilters(task: TodoTask, filters: Filters): boolean {
  if (filters.status !== "all" && String(task.status) !== filters.status) return false;
  if (filters.priority !== "all" && task.priority !== filters.priority) return false;
  if (filters.tag !== -1 && task.tag !== filters.tag) return false;
  const query = filters.query.trim().toLowerCase();
  if (query && !`${task.text} ${task.description}`.toLowerCase().includes(query)) return false;
  return true;
}

function isUnfilteredTaskView(filters: Filters): boolean {
  return filters.status === "all" && filters.priority === "all" && filters.tag === -1 && !filters.query.trim();
}

function parseDeliverySequence(value: string): number | null {
  const normalized = value.trim();
  if (!/^-?[1-9]\d*$/.test(normalized)) return null;
  const sequence = Number(normalized);
  return Number.isSafeInteger(sequence) ? sequence : null;
}

function isUndoRedoShortcut(event: KeyboardEvent): boolean {
  const key = event.key.toLowerCase();
  const modifier = event.ctrlKey || event.metaKey;
  return modifier && (key === "y" || key === "z");
}

function isFormField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return tagName === "input" || tagName === "textarea" || tagName === "select" || target.isContentEditable;
}

function toLocalDateTime(date: Date): string {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
