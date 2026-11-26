export type SortableMarriagePrinciple = {
  id: string;
  category: string;
  title: string;
  content: string;
  pinned: boolean;
  created_at: string;
  archived_at?: string | null;
};

export type MarriagePrincipleCategoryFilter = "all" | string;

export function normalizeMarriagePrinciples(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
): SortableMarriagePrinciple[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((record): record is Partial<SortableMarriagePrinciple> => Boolean(record) && typeof record === "object")
    .map((record) => ({
      id: typeof record.id === "string" ? record.id : createId(),
      category: typeof record.category === "string" ? record.category.trim() : "",
      title: typeof record.title === "string" ? record.title.trim() : "",
      content: typeof record.content === "string" ? record.content.trim() : "",
      pinned: record.pinned === true,
      created_at: typeof record.created_at === "string" ? record.created_at : createStamp(),
      archived_at: typeof record.archived_at === "string" ? record.archived_at : null,
    }))
    .filter((record) => record.category && record.title && record.content);
}

export function getMarriagePrincipleCategories<T extends SortableMarriagePrinciple>(records: T[]): string[] {
  return Array.from(new Set(records.filter((record) => !record.archived_at).map((record) => record.category)))
    .sort((first, second) => first.localeCompare(second, "zh-CN"));
}

export function getVisibleMarriagePrinciples<T extends SortableMarriagePrinciple>(
  records: T[],
  query = "",
  categoryFilter: MarriagePrincipleCategoryFilter = "all",
): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return records
    .filter((record) => !record.archived_at)
    .filter((record) => categoryFilter === "all" || record.category === categoryFilter)
    .filter((record) => !normalizedQuery || `${record.category} ${record.title} ${record.content}`.toLowerCase().includes(normalizedQuery))
    .slice()
    .sort((first, second) => {
      if (first.pinned !== second.pinned) return first.pinned ? -1 : 1;
      return timestamp(second.created_at) - timestamp(first.created_at);
    });
}

function timestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
