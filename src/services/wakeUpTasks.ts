import { STATUS_DONE, STATUS_TODO } from "../types.ts";
import type { DefaultTask, TaskStatus, TaskType, TodoTask, WakeUpOption } from "../types.ts";

export const WAKE_UP_MIGRATION_DAY = "2026-11-05";

export function shouldMigrateWakeUpTask(sourceVersion: unknown, day: string, text: unknown): boolean {
  return (typeof sourceVersion !== "number" || sourceVersion < 47) && day >= WAKE_UP_MIGRATION_DAY && text === "起床";
}

export function getDefaultTaskType(task: Pick<Partial<DefaultTask>, "text" | "task_type">): TaskType | undefined {
  return task.task_type === "wake_up" || task.text?.trim() === "起床" ? "wake_up" : undefined;
}

export function normalizeWakeUpState(
  task: Pick<Partial<TodoTask>, "task_type" | "wake_up_option" | "done_at">,
  migrate: boolean,
  fallbackDoneAt: string,
): { task_type: "wake_up"; wake_up_option: WakeUpOption | null; status: TaskStatus; done_at: string | null } | null {
  if (task.task_type !== "wake_up" && !migrate) return null;
  const option = isWakeUpOption(task.wake_up_option) ? task.wake_up_option : null;
  return {
    task_type: "wake_up",
    wake_up_option: option,
    status: option ? STATUS_DONE : STATUS_TODO,
    done_at: option ? (typeof task.done_at === "string" ? task.done_at : fallbackDoneAt) : null,
  };
}

function isWakeUpOption(value: unknown): value is WakeUpOption {
  return value === "before_0710" || value === "before_0720" || value === "before_0730" || value === "after_0730";
}
