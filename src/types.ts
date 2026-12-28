import type { AppView } from "./services/sidebarNavigation";

export const STATUS_DONE = 0;
export const STATUS_TODO = 1;
export const STATUS_IN_PROGRESS = 2;

export type TaskStatus = typeof STATUS_DONE | typeof STATUS_TODO | typeof STATUS_IN_PROGRESS;
export type Priority = "high" | "medium" | "low";
export type TagId = number;
export type TagTone = "neutral" | "green" | "blue" | "amber";
export type TaskType = "wake_up";
export type WakeUpOption = "before_0710" | "before_0720" | "before_0730" | "after_0730";
export type HabitType = "wake_before_0730";

export type TodoTag = {
  id: TagId;
  name: string;
  tone: TagTone;
};

export type DefaultTask = {
  text: string;
  tag: TagId;
  priority: Priority;
  task_type?: TaskType;
};

export type TodoTask = {
  id: string;
  text: string;
  status: TaskStatus;
  description: string;
  tag: TagId;
  priority: Priority;
  is_must_do: boolean;
  created_at: string;
  done_at: string | null;
  task_type?: TaskType;
  wake_up_option?: WakeUpOption | null;
};

export type WeeklyTask = {
  id: string;
  text: string;
  done: boolean;
  created_at: string;
  done_at: string | null;
};

export type AwesomeRecord = {
  id: string;
  text: string;
  created_at: string;
};

export type MonthlyTask = {
  id: string;
  text: string;
  description: string;
  done: boolean;
  created_at: string;
  done_at: string | null;
};

export type DeliveryStatus = "pending" | "picked" | "returned";

export type DeliveryRecord = {
  id: string;
  sequence: number | null;
  name: string;
  platform: string;
  note: string;
  purchased_at: string;
  status: DeliveryStatus;
  created_at: string;
  picked_at: string | null;
  archived_at: string | null;
};

export type Habit = {
  id: string;
  name: string;
  note: string;
  created_at: string;
  archived_at?: string | null;
  habit_type?: HabitType;
};

export type InspirationRecord = {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type MetaLearningMastery = "todo" | "learning" | "mastered" | "skilled";

export type MetaLearningAbility = {
  id: string;
  name: string;
  summary: string;
  usage: string;
  mastery: MetaLearningMastery;
  created_at: string;
  archived_at?: string | null;
};

export type VideoInspirationRecord = {
  id: string;
  channel: string;
  title: string;
  content: string;
  url: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type VideoNoteRecord = {
  id: string;
  title: string;
  quote: string;
  reflection: string;
  source: string;
  url: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type WorkExperienceRecord = {
  id: string;
  title: string;
  body: string;
  month: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type MarriagePrincipleRecord = {
  id: string;
  category: string;
  title: string;
  content: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type OnlineExperienceRecord = {
  id: string;
  title: string;
  content: string;
  scenario: string;
  source: string;
  url: string;
  category: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type PastMemoryRecord = {
  id: string;
  title: string;
  content: string;
  life_stage: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type LifeExperienceRecord = {
  id: string;
  title: string;
  content: string;
  experienced_on: string;
  created_at: string;
  updated_at: string;
};

export type DailyReadingRecord = {
  id: string;
  title: string;
  body: string;
  source: string;
  sort_order: number;
  created_at: string;
  archived_at?: string | null;
};

export type ArgumentReflectionRecord = {
  id: string;
  topic: string;
  occurred_at: string;
  content: string;
  created_at: string;
  archived_at?: string | null;
};

export type DivorcePlanRecord = {
  id: string;
  title: string;
  occurred_at: string;
  content: string;
  created_at: string;
  archived_at?: string | null;
};

export type BookRecord = {
  id: string;
  title: string;
  author: string;
  note: string;
  status: "want_to_read" | "reading" | "read";
  created_at: string;
  updated_at: string;
};

export type KindnessRecord = {
  id: string;
  title: string;
  occurred_at: string;
  content: string;
  created_at: string;
};

export type StudyGrowthType = "method" | "habit" | "mental_model";
export type StudyGrowthTitleSize = 18 | 22 | 26 | 30;

export type StudyGrowthRecord = {
  id: string;
  type: StudyGrowthType;
  title: string;
  title_size: StudyGrowthTitleSize;
  content: string;
  content_markdown: string;
  source: string;
  created_at: string;
  updated_at: string;
};

export type SkincareCategory = string;

export type SkincareProductRecord = {
  id: string;
  name: string;
  brand: string;
  category: SkincareCategory;
  description: string;
  created_at: string;
  updated_at: string;
};

export type RewardRuleMode = "fixed" | "tiered";
export type RewardRulePeriod = "daily" | "weekly" | "instant";
export type OrganizedContentType = "article" | "video";

export type RewardTier = {
  name: string;
  amount_cents: number;
};

export type RewardRuleRecord = {
  id: string;
  sequence: number | null;
  name: string;
  mode: RewardRuleMode;
  period: RewardRulePeriod | null;
  amount_cents: number | null;
  tiers: RewardTier[];
  requires_content: boolean;
  description: string;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type RewardClaimRecord = {
  id: string;
  rule_id: string;
  rule_name: string;
  amount_cents: number;
  tier_name: string | null;
  period: RewardRulePeriod;
  reward_date: string;
  claimed_at: string;
  content_title: string;
  content: string;
  content_type: OrganizedContentType | null;
  source_url: string;
};

export type PendingOrganizedContentRecord = {
  id: string;
  title: string;
  content_type: OrganizedContentType;
  source_url: string;
  created_at: string;
  updated_at: string;
};

export type RewardExpenseRecord = {
  id: string;
  purpose: string;
  amount_cents: number;
  consumed_on: string;
  note: string;
  created_at: string;
  updated_at: string;
};

export type LearnedContentType = "article" | "course" | "book" | "video" | "other";

export type LearnedContentRecord = {
  id: string;
  type: LearnedContentType;
  title: string;
  completed_on: string;
  source: string;
  url: string;
  takeaway: string;
  created_at: string;
  updated_at: string;
};

export type WardrobeItemRecord = {
  id: string;
  name: string;
  category: string;
  purchased_on: string;
  price_cents: number | null;
  source: string;
  note: string;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};

export type AiLearningDirection =
  | "llm"
  | "prompt_engineering"
  | "rag"
  | "agent"
  | "ai_tools"
  | "ml_foundations"
  | "other";

export type AiLearningRecord = LearnedContentRecord & {
  direction: AiLearningDirection;
  prelearning_id: string | null;
};

export type AiPrelearningType = "video" | "course";

export type AiPrelearningRecord = {
  id: string;
  title: string;
  type: AiPrelearningType;
  direction: AiLearningDirection;
  priority: Priority;
  source: string;
  url: string;
  note: string;
  created_at: string;
  updated_at: string;
  transferred_at: string | null;
  ai_learning_id: string | null;
};

export type AiAnimeDramaRating = "SSS" | "SS" | "S";

export type AiAnimeDramaRecord = {
  id: string;
  sequence: number | null;
  rating: AiAnimeDramaRating | null;
  title: string;
  genre: string;
  watched_on: string;
  source: string;
  url: string;
  recommendation: string;
  created_at: string;
  updated_at: string;
};

export type AnnualPlanRecord = {
  id: string;
  sequence: number | null;
  title: string;
  category: string;
  difficulty: Priority | null;
  description: string;
  progress: number;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};

export type TodoData = {
  version: number;
  todos: Record<string, TodoTask[]>;
  weeklyTodos: Record<string, WeeklyTask[]>;
  awesomeRecords: Record<string, AwesomeRecord[]>;
  monthlyTodos: Record<string, MonthlyTask[]>;
  deliveries: DeliveryRecord[];
  habits: Habit[];
  habitChecks: Record<string, Record<string, boolean>>;
  inspirations: InspirationRecord[];
  metaLearningAbilities: MetaLearningAbility[];
  videoInspirations: VideoInspirationRecord[];
  videoNotes: VideoNoteRecord[];
  workExperiences: WorkExperienceRecord[];
  marriagePrinciples: MarriagePrincipleRecord[];
  dailyReadings: DailyReadingRecord[];
  argumentReflections: ArgumentReflectionRecord[];
  divorcePlans: DivorcePlanRecord[];
  books: BookRecord[];
  kindnessRecords: KindnessRecord[];
  studyGrowthRecords: StudyGrowthRecord[];
  skincareCategories: SkincareCategory[];
  skincareProducts: SkincareProductRecord[];
  rewardRules: RewardRuleRecord[];
  rewardClaims: RewardClaimRecord[];
  rewardExpenses: RewardExpenseRecord[];
  pendingOrganizedContents: PendingOrganizedContentRecord[];
  learnedContents: LearnedContentRecord[];
  aiLearnedContents: AiLearningRecord[];
  aiPrelearningRecords: AiPrelearningRecord[];
  aiAnimeDramas: AiAnimeDramaRecord[];
  onlineExperiences: OnlineExperienceRecord[];
  wardrobeItems: WardrobeItemRecord[];
  pastMemories: PastMemoryRecord[];
  lifeExperiences: LifeExperienceRecord[];
  annualPlans: Record<string, AnnualPlanRecord[]>;
  default_applied: string[];
  auto_carry_applied: string[];
};

export type BackgroundTheme = "default" | "mint" | "sky" | "apricot" | "lavender" | "midnight";

export type AppPrefs = {
  theme: "light" | "dark";
  backgroundTheme: BackgroundTheme;
  frequentViews: AppView[];
  tags: TodoTag[];
  defaultTasks: DefaultTask[];
  deliveryPlatforms: string[];
};

export type StatusFilter = "all" | "0" | "1" | "2";
export type PriorityFilter = "all" | Priority;
export type TagFilter = -1 | TagId;

export type Filters = {
  status: StatusFilter;
  priority: PriorityFilter;
  tag: TagFilter;
  query: string;
};

export type TaskDraft = {
  text: string;
  status: TaskStatus;
  tag: TagId;
  priority: Priority;
  is_must_do: boolean;
  description: string;
  task_type?: TaskType;
};
