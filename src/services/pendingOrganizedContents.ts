import type { OrganizedContentType, PendingOrganizedContentRecord } from "../types.ts";

export const ORGANIZED_CONTENT_TYPE_OPTIONS: Array<[OrganizedContentType, string]> = [["article", "文章"], ["video", "视频"]];

export function organizedContentTypeLabel(type: OrganizedContentType | null): string | null {
  return type === "article" ? "文章" : type === "video" ? "视频" : null;
}

export function normalizePendingOrganizedContents(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
): PendingOrganizedContentRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((record): record is Partial<PendingOrganizedContentRecord> => Boolean(record) && typeof record === "object")
    .map((record) => {
      const createdAt = isDateTimeStamp(record.created_at) ? record.created_at : createStamp();
      const content_type: OrganizedContentType = record.content_type === "video" ? "video" : "article";
      return {
        id: typeof record.id === "string" && record.id ? record.id : createId(),
        title: typeof record.title === "string" ? record.title.trim() : "",
        content_type,
        source_url: typeof record.source_url === "string" ? record.source_url.trim() : "",
        created_at: createdAt,
        updated_at: isDateTimeStamp(record.updated_at) ? record.updated_at : createdAt,
      };
    })
    .filter((record) => record.title)
    .sort((first, second) => second.created_at.localeCompare(first.created_at) || second.id.localeCompare(first.id));
}

function isDateTimeStamp(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}
