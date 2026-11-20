import type { AiLearningDirection, AiPrelearningRecord, AiPrelearningType, Priority } from "../types";
import { AI_LEARNING_DIRECTION_OPTIONS, isAiLearningDirection } from "./aiLearnedContents.ts";

export type AiPrelearningTypeFilter = "all" | AiPrelearningType;
export type AiPrelearningPriorityFilter = "all" | Priority;
export type AiPrelearningStatusFilter = "all" | "pending" | "transferred";

export const AI_PRELEARNING_TYPE_OPTIONS = [
  ["video", "视频"],
  ["course", "课程"],
] as const satisfies ReadonlyArray<readonly [AiPrelearningType, string]>;

export type AiPrelearningStats = {
  pending: number;
  highPriority: number;
  video: number;
  course: number;
};

const types = new Set<AiPrelearningType>(["video", "course"]);
const priorities = new Set<Priority>(["high", "medium", "low"]);
const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

function nowStamp() {
  return new Date().toISOString();
}

function isType(value: unknown): value is AiPrelearningType {
  return typeof value === "string" && types.has(value as AiPrelearningType);
}

function isPriority(value: unknown): value is Priority {
  return typeof value === "string" && priorities.has(value as Priority);
}

export function normalizeAiPrelearningRecords(
  raw: unknown,
  createId: () => string = () => crypto.randomUUID(),
  createStamp: () => string = nowStamp,
): AiPrelearningRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => {
      const createdAt = typeof item.created_at === "string" && item.created_at ? item.created_at : createStamp();
      const linkedLearningId = typeof item.ai_learning_id === "string" && item.ai_learning_id.trim() ? item.ai_learning_id.trim() : null;
      const transferredAt = typeof item.transferred_at === "string" && item.transferred_at ? item.transferred_at : null;
      return {
        id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : createId(),
        title: typeof item.title === "string" ? item.title.trim() : "",
        type: isType(item.type) ? item.type : "video",
        direction: isAiLearningDirection(item.direction) ? item.direction : "other",
        priority: isPriority(item.priority) ? item.priority : "medium",
        source: typeof item.source === "string" ? item.source.trim() : "",
        url: typeof item.url === "string" ? item.url.trim() : "",
        note: typeof item.note === "string" ? item.note.trim() : "",
        created_at: createdAt,
        updated_at: typeof item.updated_at === "string" && item.updated_at ? item.updated_at : createdAt,
        transferred_at: linkedLearningId && transferredAt ? transferredAt : null,
        ai_learning_id: linkedLearningId && transferredAt ? linkedLearningId : null,
      };
    });
}

function sortRecords(records: AiPrelearningRecord[]) {
  return [...records].sort((left, right) =>
    priorityOrder[left.priority] - priorityOrder[right.priority] || right.updated_at.localeCompare(left.updated_at),
  );
}

export function getVisibleAiPrelearningRecords(
  records: AiPrelearningRecord[],
  query = "",
  typeFilter: AiPrelearningTypeFilter = "all",
  directionFilter: "all" | AiLearningDirection = "all",
  priorityFilter: AiPrelearningPriorityFilter = "all",
  statusFilter: AiPrelearningStatusFilter = "pending",
) {
  const keyword = query.trim().toLocaleLowerCase();
  return sortRecords(records).filter((record) => {
    if (typeFilter !== "all" && record.type !== typeFilter) return false;
    if (directionFilter !== "all" && record.direction !== directionFilter) return false;
    if (priorityFilter !== "all" && record.priority !== priorityFilter) return false;
    if (statusFilter === "pending" && record.transferred_at) return false;
    if (statusFilter === "transferred" && !record.transferred_at) return false;
    return !keyword || [record.title, record.source, record.note].some((value) => value.toLocaleLowerCase().includes(keyword));
  });
}

export function getAiPrelearningStats(records: AiPrelearningRecord[]): AiPrelearningStats {
  const pending = records.filter((record) => !record.transferred_at);
  return {
    pending: pending.length,
    highPriority: pending.filter((record) => record.priority === "high").length,
    video: pending.filter((record) => record.type === "video").length,
    course: pending.filter((record) => record.type === "course").length,
  };
}

export function aiPrelearningTypeLabel(type: AiPrelearningType) {
  return AI_PRELEARNING_TYPE_OPTIONS.find(([value]) => value === type)?.[1] ?? "视频";
}

export { AI_LEARNING_DIRECTION_OPTIONS };
