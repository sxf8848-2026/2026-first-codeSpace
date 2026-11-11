import type { AiAnimeDramaRating, AiAnimeDramaRecord } from "../types";

export type AiAnimeDramaGenreFilter = "all" | string;
export type AiAnimeDramaRatingFilter = "all" | "unrated" | AiAnimeDramaRating;

function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeSequence(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
}

function normalizeRating(value: unknown): AiAnimeDramaRating | null {
  return value === "SSS" || value === "SS" || value === "S" ? value : null;
}

export function normalizeAiAnimeDramas(
  raw: unknown,
  createId: () => string,
  createTimestamp: () => string,
): AiAnimeDramaRecord[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((value) => {
    if (!value || typeof value !== "object") return [];
    const record = value as Partial<AiAnimeDramaRecord>;
    const createdAt = normalizeText(record.created_at) || createTimestamp();
    const title = normalizeText(record.title);
    const recommendation = normalizeText(record.recommendation);
    if (!title || !recommendation) return [];

    return [{
      id: normalizeText(record.id) || createId(),
      sequence: normalizeSequence(record.sequence),
      rating: normalizeRating(record.rating),
      title,
      genre: normalizeText(record.genre),
      watched_on: isDateKey(normalizeText(record.watched_on)) ? normalizeText(record.watched_on) : "",
      source: normalizeText(record.source),
      url: normalizeText(record.url),
      recommendation,
      created_at: createdAt,
      updated_at: normalizeText(record.updated_at) || createdAt,
    }];
  });
}

export function getAiAnimeDramaGenres(records: AiAnimeDramaRecord[]): string[] {
  return [...new Set(records.map((record) => record.genre).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, "zh-CN"));
}

export function getVisibleAiAnimeDramas(
  records: AiAnimeDramaRecord[],
  query = "",
  genreFilter: AiAnimeDramaGenreFilter = "all",
  ratingFilter: AiAnimeDramaRatingFilter = "all",
): AiAnimeDramaRecord[] {
  const keyword = query.trim().toLocaleLowerCase();
  return records
    .filter((record) => genreFilter === "all" || record.genre === genreFilter)
    .filter((record) => ratingFilter === "all" || (ratingFilter === "unrated" ? record.rating === null : record.rating === ratingFilter))
    .filter((record) => !keyword || [record.title, record.genre, record.source, record.recommendation]
      .some((value) => value.toLocaleLowerCase().includes(keyword)))
    .slice()
    .sort((left, right) => {
      if (left.sequence !== null && right.sequence !== null) return left.sequence - right.sequence;
      if (left.sequence !== null) return -1;
      if (right.sequence !== null) return 1;
      if (left.watched_on && right.watched_on) {
        return right.watched_on.localeCompare(left.watched_on) || right.created_at.localeCompare(left.created_at);
      }
      if (left.watched_on) return -1;
      if (right.watched_on) return 1;
      return right.created_at.localeCompare(left.created_at);
    });
}
