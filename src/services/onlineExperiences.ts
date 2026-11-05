import type { OnlineExperienceRecord } from "../types";

export const DEFAULT_ONLINE_EXPERIENCE_CATEGORIES = ["生活", "学习", "工作", "健康", "人际", "消费", "理财", "其他"];
export const DEFAULT_ONLINE_EXPERIENCE_SOURCES = ["小红书", "知乎", "B站", "抖音", "微博", "公众号", "其他"];

export type OnlineExperienceFilter = "all" | string;

export type OnlineExperienceStats = {
  total: number;
  monthCount: number;
  categories: Array<{ name: string; count: number }>;
  sources: Array<{ name: string; count: number }>;
};

export function normalizeOnlineExperiences(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
): OnlineExperienceRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((record): record is Partial<OnlineExperienceRecord> => Boolean(record) && typeof record === "object")
    .map((record) => ({
      id: typeof record.id === "string" ? record.id : createId(),
      title: typeof record.title === "string" ? record.title.trim() : "",
      content: typeof record.content === "string" ? record.content.trim() : "",
      scenario: typeof record.scenario === "string" ? record.scenario.trim() : "",
      source: typeof record.source === "string" ? record.source.trim() : "",
      url: typeof record.url === "string" ? record.url.trim() : "",
      category: typeof record.category === "string" ? record.category.trim() : "",
      pinned: record.pinned === true,
      created_at: typeof record.created_at === "string" ? record.created_at : createStamp(),
      archived_at: typeof record.archived_at === "string" ? record.archived_at : null,
    }))
    .filter((record) => record.title && record.content && record.source && record.category);
}

export function getVisibleOnlineExperiences(
  records: OnlineExperienceRecord[],
  query = "",
  categoryFilter: OnlineExperienceFilter = "all",
  sourceFilter: OnlineExperienceFilter = "all",
): OnlineExperienceRecord[] {
  const normalizedQuery = query.trim().toLowerCase();
  return records
    .filter((record) => !record.archived_at)
    .filter((record) => categoryFilter === "all" || sameText(record.category, categoryFilter))
    .filter((record) => sourceFilter === "all" || sameText(record.source, sourceFilter))
    .filter((record) => !normalizedQuery || `${record.title} ${record.content} ${record.scenario} ${record.source} ${record.category}`.toLowerCase().includes(normalizedQuery))
    .slice()
    .sort((first, second) => Number(second.pinned) - Number(first.pinned) || timestamp(second.created_at) - timestamp(first.created_at));
}

export function getOnlineExperienceCategories(records: OnlineExperienceRecord[]): string[] {
  return collectOptions(DEFAULT_ONLINE_EXPERIENCE_CATEGORIES, records.filter((record) => !record.archived_at).map((record) => record.category));
}

export function getOnlineExperienceSources(records: OnlineExperienceRecord[]): string[] {
  return collectOptions(DEFAULT_ONLINE_EXPERIENCE_SOURCES, records.filter((record) => !record.archived_at).map((record) => record.source));
}

export function getOnlineExperienceStats(records: OnlineExperienceRecord[], currentMonth: string): OnlineExperienceStats {
  const active = records.filter((record) => !record.archived_at);
  return {
    total: active.length,
    monthCount: active.filter((record) => localMonth(record.created_at) === currentMonth).length,
    categories: countValues(active.map((record) => record.category)),
    sources: countValues(active.map((record) => record.source)),
  };
}

function collectOptions(defaults: string[], values: string[]): string[] {
  const options = new Map<string, string>();
  [...defaults, ...values].forEach((value) => {
    const trimmed = value.trim();
    if (trimmed && !options.has(trimmed.toLowerCase())) options.set(trimmed.toLowerCase(), trimmed);
  });
  return Array.from(options.values());
}

function countValues(values: string[]): Array<{ name: string; count: number }> {
  const counts = new Map<string, { name: string; count: number }>();
  values.forEach((value) => {
    const key = value.trim().toLowerCase();
    const current = counts.get(key);
    counts.set(key, current ? { ...current, count: current.count + 1 } : { name: value.trim(), count: 1 });
  });
  return Array.from(counts.values()).sort((first, second) => second.count - first.count || first.name.localeCompare(second.name, "zh-CN"));
}

function sameText(first: string, second: string): boolean {
  return first.trim().toLowerCase() === second.trim().toLowerCase();
}

function localMonth(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}`;
}

function timestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
