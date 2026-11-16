export type SkincareCategory = string;
export type SkincareCategoryFilter = "all" | SkincareCategory;

export type SortableSkincareProduct = {
  id: string;
  name: string;
  brand: string;
  category: SkincareCategory;
  description: string;
  created_at: string;
  updated_at: string;
};

export const DEFAULT_SKINCARE_CATEGORIES = ["洁面", "爽肤水", "精华", "乳液", "面霜", "防晒", "面膜", "其他"];

const legacyCategoryLabels: Record<string, string> = {
  cleanser: "洁面",
  toner: "爽肤水",
  serum: "精华",
  lotion: "乳液",
  cream: "面霜",
  sunscreen: "防晒",
  mask: "面膜",
  other: "其他",
};

export function normalizeSkincareCategories(raw: unknown): SkincareCategory[] {
  if (!Array.isArray(raw)) return [...DEFAULT_SKINCARE_CATEGORIES];
  return raw.reduce<SkincareCategory[]>((categories, item) => {
    const category = normalizeSkincareCategoryName(item);
    return category && !categories.some((existing) => sameSkincareCategory(existing, category)) ? [...categories, category] : categories;
  }, []);
}

export function normalizeSkincareCategoryName(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return legacyCategoryLabels[trimmed] ?? trimmed;
}

export function sameSkincareCategory(first: string, second: string): boolean {
  return first.trim().toLocaleLowerCase("zh-CN") === second.trim().toLocaleLowerCase("zh-CN");
}

export function moveSkincareCategory(categories: SkincareCategory[], index: number, direction: -1 | 1): SkincareCategory[] {
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || index >= categories.length || nextIndex >= categories.length) return categories;
  const next = [...categories];
  [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
  return next;
}

export function skincareCategoryLabel(category: SkincareCategory): string {
  return category || "未分类";
}

export function normalizeSkincareProducts(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
  categories: SkincareCategory[] = DEFAULT_SKINCARE_CATEGORIES,
): SortableSkincareProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((record): record is Partial<SortableSkincareProduct> => Boolean(record) && typeof record === "object")
    .map((record) => {
      const createdAt = isDateTimeStamp(record.created_at) ? record.created_at : createStamp();
      const category = normalizeSkincareCategoryName(record.category);
      return {
        id: typeof record.id === "string" ? record.id : createId(),
        name: typeof record.name === "string" ? record.name.trim() : "",
        brand: typeof record.brand === "string" ? record.brand.trim() : "",
        category: category && categories.some((item) => sameSkincareCategory(item, category)) ? category : "",
        description: typeof record.description === "string" ? record.description.trim() : "",
        created_at: createdAt,
        updated_at: isDateTimeStamp(record.updated_at) ? record.updated_at : createdAt,
      };
    })
    .filter((record) => record.name);
}

export function getVisibleSkincareProducts<T extends SortableSkincareProduct>(
  records: T[],
  query = "",
  categoryFilter: SkincareCategoryFilter = "all",
): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return records
    .filter((record) => categoryFilter === "all" || sameSkincareCategory(record.category, categoryFilter))
    .filter((record) => !normalizedQuery || `${record.name} ${record.brand} ${record.description}`.toLowerCase().includes(normalizedQuery))
    .slice()
    .sort((first, second) => timestamp(second.created_at) - timestamp(first.created_at));
}

function isDateTimeStamp(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function timestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
