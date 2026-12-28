import type { AnnualPlanRecord, Priority } from "../types";

export const DEFAULT_ANNUAL_PLAN_CATEGORIES = ["工作", "学习", "健康", "财务", "生活", "其他"];

export type AnnualPlanStatusFilter = "in_progress" | "completed" | "archived";
export type AnnualPlanDifficultyFilter = "all" | "unassessed" | Priority;

export const ANNUAL_PLAN_DIFFICULTY_OPTIONS: Array<{ value: Priority; label: string }> = [
  { value: "high", label: "高难度" },
  { value: "medium", label: "中难度" },
  { value: "low", label: "低难度" },
];

export type AnnualPlanCategoryStat = {
  category: string;
  count: number;
  averageProgress: number;
};

export type AnnualPlanStats = {
  totalCount: number;
  completedCount: number;
  averageProgress: number;
  categories: AnnualPlanCategoryStat[];
};

const yearPattern = /^\d{4}$/;

export function normalizeAnnualPlans(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
): Record<string, AnnualPlanRecord[]> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([year, records]) => yearPattern.test(year) && Array.isArray(records))
      .map(([year, records]) => [year, (records as unknown[])
        .filter((record): record is Partial<AnnualPlanRecord> => Boolean(record) && typeof record === "object")
        .map((record) => {
          const createdAt = typeof record.created_at === "string" ? record.created_at : createStamp();
          const progress = typeof record.progress === "number" && Number.isInteger(record.progress) && record.progress >= 0 && record.progress <= 100
            ? record.progress
            : 0;
          const difficulty: Priority | null = record.difficulty === "high" || record.difficulty === "medium" || record.difficulty === "low"
            ? record.difficulty
            : null;
          const sequence = typeof record.sequence === "number" && Number.isSafeInteger(record.sequence) && record.sequence > 0
            ? record.sequence
            : null;
          return {
            id: typeof record.id === "string" ? record.id : createId(),
            sequence,
            title: typeof record.title === "string" ? record.title.trim() : "",
            category: typeof record.category === "string" ? record.category.trim() : "",
            difficulty,
            description: typeof record.description === "string" ? record.description.trim() : "",
            progress,
            created_at: createdAt,
            updated_at: typeof record.updated_at === "string" ? record.updated_at : createdAt,
            archived_at: typeof record.archived_at === "string" ? record.archived_at : null,
          };
        })
        .filter((record) => record.title && record.category),
      ]),
  );
}

export function getAnnualPlanCategories(records: AnnualPlanRecord[]): string[] {
  const custom = new Map<string, string>();
  records.filter((record) => !record.archived_at).forEach((record) => {
    const name = record.category.trim();
    const key = name.toLocaleLowerCase("zh-CN");
    if (name && !DEFAULT_ANNUAL_PLAN_CATEGORIES.some((category) => sameText(category, name))) custom.set(key, name);
  });
  return [...DEFAULT_ANNUAL_PLAN_CATEGORIES, ...Array.from(custom.values()).sort((first, second) => first.localeCompare(second, "zh-CN"))];
}

export function getVisibleAnnualPlans(
  records: AnnualPlanRecord[],
  query = "",
  categoryFilter = "all",
  statusFilter: AnnualPlanStatusFilter = "in_progress",
  difficultyFilter: AnnualPlanDifficultyFilter = "all",
): AnnualPlanRecord[] {
  const keyword = query.trim().toLocaleLowerCase("zh-CN");
  return records
    .filter((record) => statusFilter === "archived" ? Boolean(record.archived_at) : !record.archived_at)
    .filter((record) => statusFilter !== "in_progress" || record.progress < 100)
    .filter((record) => statusFilter !== "completed" || record.progress === 100)
    .filter((record) => categoryFilter === "all" || sameText(record.category, categoryFilter))
    .filter((record) => difficultyFilter === "all" || (difficultyFilter === "unassessed" ? record.difficulty === null : record.difficulty === difficultyFilter))
    .filter((record) => !keyword || `${record.title} ${record.description}`.toLocaleLowerCase("zh-CN").includes(keyword))
    .slice()
    .sort((first, second) => (
      (first.sequence ?? Number.MAX_SAFE_INTEGER) - (second.sequence ?? Number.MAX_SAFE_INTEGER)
      || Number(first.progress === 100) - Number(second.progress === 100)
      || timestamp(second.updated_at) - timestamp(first.updated_at)
    ));
}

export function findAnnualPlanBySequence(records: AnnualPlanRecord[], sequence: number, excludedId?: string): AnnualPlanRecord | undefined {
  return records.find((record) => record.id !== excludedId && record.sequence === sequence);
}

export function annualPlanDifficultyLabel(difficulty: Priority | null): string {
  return difficulty === "high" ? "高难度" : difficulty === "medium" ? "中难度" : difficulty === "low" ? "低难度" : "待评估";
}

export function getAnnualPlanDescriptionHeight(scrollHeight: number, minHeight = 80, maxHeight = 360): number {
  const measuredHeight = Number.isFinite(scrollHeight) ? Math.ceil(scrollHeight) : minHeight;
  return Math.min(maxHeight, Math.max(minHeight, measuredHeight));
}

export function getAnnualPlanStats(records: AnnualPlanRecord[]): AnnualPlanStats {
  const totals = new Map<string, { category: string; count: number; progress: number }>();
  records.forEach((record) => {
    const key = record.category.trim().toLocaleLowerCase("zh-CN");
    const current = totals.get(key) ?? { category: record.category, count: 0, progress: 0 };
    current.count += 1;
    current.progress += record.progress;
    totals.set(key, current);
  });
  const totalProgress = records.reduce((sum, record) => sum + record.progress, 0);
  return {
    totalCount: records.length,
    completedCount: records.filter((record) => record.progress === 100).length,
    averageProgress: records.length ? Math.round(totalProgress / records.length) : 0,
    categories: Array.from(totals.values())
      .map((item) => ({ category: item.category, count: item.count, averageProgress: Math.round(item.progress / item.count) }))
      .sort((first, second) => categoryOrder(first.category) - categoryOrder(second.category) || first.category.localeCompare(second.category, "zh-CN")),
  };
}

function categoryOrder(category: string): number {
  const index = DEFAULT_ANNUAL_PLAN_CATEGORIES.findIndex((item) => sameText(item, category));
  return index === -1 ? DEFAULT_ANNUAL_PLAN_CATEGORIES.length : index;
}

function sameText(first: string, second: string): boolean {
  return first.trim().toLocaleLowerCase("zh-CN") === second.trim().toLocaleLowerCase("zh-CN");
}

function timestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
