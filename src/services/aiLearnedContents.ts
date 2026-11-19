import type { AiLearningDirection, AiLearningRecord, LearnedContentType } from "../types";

export type AiLearningDirectionFilter = "all" | AiLearningDirection;
export type AiLearnedContentTypeFilter = "all" | LearnedContentType;
export type AiLearnedContentMonthFilter = "all" | string;

export const AI_LEARNING_DIRECTION_OPTIONS = [
  ["llm", "大模型"],
  ["prompt_engineering", "提示工程"],
  ["rag", "RAG"],
  ["agent", "智能体"],
  ["ai_tools", "AI工具"],
  ["ml_foundations", "机器学习基础"],
  ["other", "其他"],
] as const satisfies ReadonlyArray<readonly [AiLearningDirection, string]>;

export type AiLearnedContentStats = {
  total: number;
  currentMonth: number;
  typeCounts: Record<LearnedContentType, number>;
  directionCounts: Record<AiLearningDirection, number>;
  trend: Array<{ month: string; count: number }>;
};

const learnedTypes = new Set<LearnedContentType>(["article", "course", "book", "video", "other"]);
const directions = new Set<AiLearningDirection>(AI_LEARNING_DIRECTION_OPTIONS.map(([value]) => value));

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthKey(date: Date): string {
  return dateKey(date).slice(0, 7);
}

function nowStamp(): string {
  return new Date().toISOString();
}

function isLearnedContentType(value: unknown): value is LearnedContentType {
  return typeof value === "string" && learnedTypes.has(value as LearnedContentType);
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && dateKey(date) === value;
}

function createTypeCounts(): Record<LearnedContentType, number> {
  return { article: 0, course: 0, book: 0, video: 0, other: 0 };
}

function createDirectionCounts(): Record<AiLearningDirection, number> {
  return {
    llm: 0,
    prompt_engineering: 0,
    rag: 0,
    agent: 0,
    ai_tools: 0,
    ml_foundations: 0,
    other: 0,
  };
}

function sortRecords(records: AiLearningRecord[]) {
  return [...records].sort(
    (left, right) =>
      right.completed_on.localeCompare(left.completed_on) || right.created_at.localeCompare(left.created_at),
  );
}

export function normalizeAiLearnedContents(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = nowStamp,
  createDay: () => string = () => dateKey(new Date()),
): AiLearningRecord[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => {
      const createdAt = typeof item.created_at === "string" && item.created_at ? item.created_at : createStamp();
      const completedOn = typeof item.completed_on === "string" && isDate(item.completed_on) ? item.completed_on : createDay();
      const type = typeof item.type === "string" && isLearnedContentType(item.type) ? item.type : "other";
      const direction = typeof item.direction === "string" && directions.has(item.direction as AiLearningDirection)
        ? (item.direction as AiLearningDirection)
        : "other";

      return {
        id: typeof item.id === "string" && item.id ? item.id : createId(),
        title: typeof item.title === "string" ? item.title.trim() : "",
        type,
        direction,
        completed_on: completedOn,
        source: typeof item.source === "string" ? item.source.trim() : "",
        url: typeof item.url === "string" ? item.url.trim() : "",
        takeaway: typeof item.takeaway === "string" ? item.takeaway.trim() : "",
        prelearning_id: typeof item.prelearning_id === "string" && item.prelearning_id.trim() ? item.prelearning_id.trim() : null,
        created_at: createdAt,
        updated_at: typeof item.updated_at === "string" && item.updated_at ? item.updated_at : createdAt,
      };
    });
}

export function getVisibleAiLearnedContents(
  records: AiLearningRecord[],
  query = "",
  typeFilter: AiLearnedContentTypeFilter = "all",
  directionFilter: AiLearningDirectionFilter = "all",
  monthFilter: AiLearnedContentMonthFilter = "all",
) {
  const keyword = query.trim().toLocaleLowerCase();
  return sortRecords(records).filter((record) => {
    if (typeFilter !== "all" && record.type !== typeFilter) return false;
    if (directionFilter !== "all" && record.direction !== directionFilter) return false;
    if (monthFilter !== "all" && !record.completed_on.startsWith(monthFilter)) return false;
    if (!keyword) return true;
    return [record.title, record.source, record.takeaway].some((value) => value.toLocaleLowerCase().includes(keyword));
  });
}

export function getAiLearnedContentMonths(records: AiLearningRecord[]) {
  return [...new Set(records.map((record) => record.completed_on.slice(0, 7)))].sort((left, right) => right.localeCompare(left));
}

export function getAiLearnedContentStats(records: AiLearningRecord[], currentMonth = monthKey(new Date())): AiLearnedContentStats {
  const typeCounts = createTypeCounts();
  const directionCounts = createDirectionCounts();
  const trend = Array.from({ length: 12 }, (_, index) => {
    const cursor = new Date(`${currentMonth}-01T00:00:00`);
    cursor.setMonth(cursor.getMonth() - (11 - index));
    return { month: monthKey(cursor), count: 0 };
  });
  const trendByMonth = new Map(trend.map((entry) => [entry.month, entry]));

  records.forEach((record) => {
    typeCounts[record.type] += 1;
    directionCounts[record.direction] += 1;
    const entry = trendByMonth.get(record.completed_on.slice(0, 7));
    if (entry) entry.count += 1;
  });

  return {
    total: records.length,
    currentMonth: records.filter((record) => record.completed_on.startsWith(currentMonth)).length,
    typeCounts,
    directionCounts,
    trend,
  };
}

export function aiLearningDirectionLabel(direction: AiLearningDirection) {
  return AI_LEARNING_DIRECTION_OPTIONS.find(([value]) => value === direction)?.[1] ?? "其他";
}

export function isAiLearningDirection(value: unknown): value is AiLearningDirection {
  return typeof value === "string" && directions.has(value as AiLearningDirection);
}
