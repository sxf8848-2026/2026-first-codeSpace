import type { LifeExperienceRecord } from "../types";

export type LifeExperienceMonthGroup = {
  month: string;
  records: LifeExperienceRecord[];
};

export function normalizeLifeExperiences(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
): LifeExperienceRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((record): record is Partial<LifeExperienceRecord> => Boolean(record) && typeof record === "object")
    .map((record) => {
      const createdAt = isDateTimeStamp(record.created_at) ? record.created_at : createStamp();
      return {
        id: typeof record.id === "string" ? record.id : createId(),
        title: typeof record.title === "string" ? record.title.trim() : "",
        content: typeof record.content === "string" ? record.content.trim() : "",
        experienced_on: isDateKey(record.experienced_on) ? record.experienced_on : "",
        created_at: createdAt,
        updated_at: isDateTimeStamp(record.updated_at) ? record.updated_at : createdAt,
      };
    })
    .filter((record) => record.title && record.content && isDateKey(record.experienced_on));
}

export function getVisibleLifeExperiences(records: LifeExperienceRecord[], query = ""): LifeExperienceRecord[] {
  const keyword = query.trim().toLocaleLowerCase("zh-CN");
  return records
    .filter((record) => !keyword || `${record.title} ${record.content}`.toLocaleLowerCase("zh-CN").includes(keyword))
    .slice()
    .sort((first, second) => second.experienced_on.localeCompare(first.experienced_on) || second.created_at.localeCompare(first.created_at));
}

export function getLifeExperienceGroups(records: LifeExperienceRecord[], query = ""): LifeExperienceMonthGroup[] {
  const groups = new Map<string, LifeExperienceRecord[]>();
  getVisibleLifeExperiences(records, query).forEach((record) => {
    const month = record.experienced_on.slice(0, 7);
    const current = groups.get(month) ?? [];
    current.push(record);
    groups.set(month, current);
  });
  return Array.from(groups.entries()).map(([month, groupRecords]) => ({ month, records: groupRecords }));
}

function isDateKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00`));
}

function isDateTimeStamp(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}
