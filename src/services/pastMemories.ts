import type { PastMemoryRecord } from "../types";

export const DEFAULT_LIFE_STAGES = ["童年", "学生时代", "大学", "工作初期", "工作阶段"];

export type PastMemoryStageFilter = "all" | string;

export type PastMemoryGroup = {
  stage: string;
  records: PastMemoryRecord[];
};

export function normalizePastMemories(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = () => new Date().toISOString(),
): PastMemoryRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((record): record is Partial<PastMemoryRecord> => Boolean(record) && typeof record === "object")
    .map((record) => ({
      id: typeof record.id === "string" ? record.id : createId(),
      title: typeof record.title === "string" ? record.title.trim() : "",
      content: typeof record.content === "string" ? record.content.trim() : "",
      life_stage: typeof record.life_stage === "string" ? record.life_stage.trim() : "",
      pinned: record.pinned === true,
      created_at: typeof record.created_at === "string" ? record.created_at : createStamp(),
      archived_at: typeof record.archived_at === "string" ? record.archived_at : null,
    }))
    .filter((record) => record.title && record.content && record.life_stage);
}

export function getPastMemoryStages(records: PastMemoryRecord[]): string[] {
  const customStages = new Map<string, { name: string; firstCreatedAt: number }>();
  records
    .filter((record) => !record.archived_at)
    .forEach((record) => {
      const key = record.life_stage.trim().toLowerCase();
      if (!key || DEFAULT_LIFE_STAGES.some((stage) => sameText(stage, record.life_stage))) return;
      const firstCreatedAt = timestamp(record.created_at);
      const current = customStages.get(key);
      if (!current || firstCreatedAt < current.firstCreatedAt) customStages.set(key, { name: record.life_stage.trim(), firstCreatedAt });
    });
  return [
    ...DEFAULT_LIFE_STAGES,
    ...Array.from(customStages.values())
      .sort((first, second) => first.firstCreatedAt - second.firstCreatedAt || first.name.localeCompare(second.name, "zh-CN"))
      .map((stage) => stage.name),
  ];
}

export function getPastMemoryGroups(
  records: PastMemoryRecord[],
  query = "",
  stageFilter: PastMemoryStageFilter = "all",
): PastMemoryGroup[] {
  const normalizedQuery = query.trim().toLowerCase();
  const visible = records
    .filter((record) => !record.archived_at)
    .filter((record) => stageFilter === "all" || sameText(record.life_stage, stageFilter))
    .filter((record) => !normalizedQuery || `${record.title} ${record.content} ${record.life_stage}`.toLowerCase().includes(normalizedQuery));

  return getPastMemoryStages(records)
    .map((stage) => ({
      stage,
      records: visible
        .filter((record) => sameText(record.life_stage, stage))
        .slice()
        .sort((first, second) => Number(second.pinned) - Number(first.pinned) || timestamp(second.created_at) - timestamp(first.created_at)),
    }))
    .filter((group) => group.records.length > 0);
}

function sameText(first: string, second: string): boolean {
  return first.trim().toLowerCase() === second.trim().toLowerCase();
}

function timestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
