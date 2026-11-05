import type { Habit, TodoTask, WakeUpOption } from "../types";

export type HabitChecks = Record<string, Record<string, boolean>>;

export type HabitView = Habit & {
  checked: boolean;
  totalCompletions: number;
};

export const WAKE_UP_HABIT_SYNC_DAY = "2026-11-05";

export function calculateHabitTotalCompletions(checks: HabitChecks, habitId: string, day: string): number {
  return Object.entries(checks).filter(([checkDay, dayChecks]) => checkDay <= day && dayChecks[habitId] === true).length;
}

export function getVisibleHabits(habits: Habit[]): Habit[] {
  return habits.filter((habit) => !habit.archived_at);
}

export function normalizeHabit(
  habit: Partial<Habit>,
  createId: () => string = () => crypto.randomUUID(),
  now: () => string = () => new Date().toISOString(),
  migrateWakeUpHabit = false,
): Habit {
  const normalized: Habit = {
    id: typeof habit.id === "string" ? habit.id : createId(),
    name: typeof habit.name === "string" ? habit.name.trim() : "",
    note: typeof habit.note === "string" ? habit.note : "",
    created_at: typeof habit.created_at === "string" ? habit.created_at : now(),
    archived_at: typeof habit.archived_at === "string" ? habit.archived_at : null,
  };
  if (habit.habit_type === "wake_before_0730" || migrateWakeUpHabit) normalized.habit_type = "wake_before_0730";
  return normalized;
}

export function isWakeUpHabitAutoManaged(habit: Habit, day: string): boolean {
  return habit.habit_type === "wake_before_0730" && !habit.archived_at && day >= WAKE_UP_HABIT_SYNC_DAY;
}

export function isWakeUpOptionOnTime(option: WakeUpOption | null | undefined): boolean {
  return option === "before_0710" || option === "before_0720" || option === "before_0730";
}

export function syncWakeUpHabitCheck(
  habits: Habit[],
  checks: HabitChecks,
  day: string,
  today: string,
  option: WakeUpOption | null | undefined,
): HabitChecks {
  if (day < WAKE_UP_HABIT_SYNC_DAY || day > today) return checks;
  const habit = habits.find((item) => isWakeUpHabitAutoManaged(item, day));
  if (!habit) return checks;
  return setHabitCheckForDay(checks, day, habit.id, today, isWakeUpOptionOnTime(option));
}

export function reconcileWakeUpHabitChecks(
  habits: Habit[],
  checks: HabitChecks,
  todos: Record<string, TodoTask[]>,
  today: string,
): HabitChecks {
  let next = checks;
  for (const [day, tasks] of Object.entries(todos)) {
    if (day < WAKE_UP_HABIT_SYNC_DAY || day > today) continue;
    const wakeUpTask = tasks.find((task) => task.task_type === "wake_up");
    if (!wakeUpTask) continue;
    next = syncWakeUpHabitCheck(habits, next, day, today, wakeUpTask.wake_up_option);
  }
  return next;
}

export function getHabitViews(habits: Habit[], checks: HabitChecks, day: string): HabitView[] {
  return getVisibleHabits(habits).map((habit) => ({
    ...habit,
    checked: checks[day]?.[habit.id] === true,
    totalCompletions: calculateHabitTotalCompletions(checks, habit.id, day),
  }));
}

export function getHabitCompletion(habits: Habit[], checks: HabitChecks, day: string): { done: number; total: number } {
  const visibleHabits = getVisibleHabits(habits);
  return {
    done: visibleHabits.filter((habit) => checks[day]?.[habit.id] === true).length,
    total: visibleHabits.length,
  };
}

export function canEditHabitDate(day: string, today: string): boolean {
  return day <= today;
}

export function toggleHabitCheckForDay(checks: HabitChecks, day: string, habitId: string, today: string): HabitChecks {
  if (!canEditHabitDate(day, today)) return checks;
  const dayChecks = { ...(checks[day] ?? {}) };
  if (dayChecks[habitId]) {
    delete dayChecks[habitId];
  } else {
    dayChecks[habitId] = true;
  }
  const nextChecks = { ...checks };
  if (Object.keys(dayChecks).length) {
    nextChecks[day] = dayChecks;
  } else {
    delete nextChecks[day];
  }
  return nextChecks;
}

export function setHabitCheckForDay(checks: HabitChecks, day: string, habitId: string, today: string, checked: boolean): HabitChecks {
  if (!canEditHabitDate(day, today)) return checks;
  const dayChecks = { ...(checks[day] ?? {}) };
  if (checked) {
    dayChecks[habitId] = true;
  } else {
    delete dayChecks[habitId];
  }
  const nextChecks = { ...checks };
  if (Object.keys(dayChecks).length) {
    nextChecks[day] = dayChecks;
  } else {
    delete nextChecks[day];
  }
  return nextChecks;
}
