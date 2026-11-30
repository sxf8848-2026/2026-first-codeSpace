import assert from "node:assert/strict";
import test from "node:test";
import {
  canReorderDailyTasks,
  getAutoCarrySourceDay,
  getCarryOverTaskDrafts,
  moveDailyTaskBeforeWithinStatus,
  moveDailyTaskWithinStatus,
  setWakeUpOption,
  sortDailyTasksByStatus,
} from "../src/services/dailyTasks.ts";

const task = (id, status, overrides = {}) => ({
  id,
  text: id,
  status,
  priority: "medium",
  is_must_do: false,
  created_at: "2026-10-28T00:00:00.000Z",
  done_at: status === 0 ? "2026-10-28T01:00:00.000Z" : null,
  description: "",
  tag: 0,
  ...overrides,
});

test("sorts daily tasks by status then must-do while keeping each group stable", () => {
  const tasks = [task("done-a", 0), task("todo-a", 1), task("doing-a", 2), task("done-b", 0, { is_must_do: true }), task("todo-b", 1, { is_must_do: true }), task("doing-b", 2, { is_must_do: true })];
  const sorted = sortDailyTasksByStatus(tasks);

  assert.deepEqual(sorted.map((item) => item.id), ["doing-b", "doing-a", "todo-b", "todo-a", "done-b", "done-a"]);
  assert.deepEqual(tasks.map((item) => item.id), ["done-a", "todo-a", "doing-a", "done-b", "todo-b", "doing-b"]);
  assert.notStrictEqual(sorted, tasks);
});

test("completed tasks sink and return to their original manual position when reopened", () => {
  const tasks = [task("first", 1), task("second", 1), task("done", 0)];
  const completed = tasks.map((item) => item.id === "first" ? { ...item, status: 0 } : item);
  assert.deepEqual(sortDailyTasksByStatus(completed).map((item) => item.id), ["second", "first", "done"]);

  const reopened = completed.map((item) => item.id === "first" ? { ...item, status: 1 } : item);
  assert.deepEqual(sortDailyTasksByStatus(reopened).map((item) => item.id), ["first", "second", "done"]);
});

test("status sorting composes with keyword, category, and priority filtering", () => {
  const tasks = [
    task("done", 0, { text: "阅读资料", tag: 1, priority: "high" }),
    task("todo", 1, { text: "阅读文章", tag: 1, priority: "high" }),
    task("doing", 2, { text: "阅读书籍", tag: 1, priority: "high" }),
    task("other", 2, { text: "跑步", tag: 2, priority: "low" }),
  ];
  const matched = tasks.filter((item) => item.text.includes("阅读") && item.tag === 1 && item.priority === "high");
  assert.deepEqual(sortDailyTasksByStatus(matched).map((item) => item.id), ["doing", "todo", "done"]);
});

test("only allows drag reordering within the same status and must-do group", () => {
  const todoA = task("todo-a", 1);
  const todoB = task("todo-b", 1);
  const mustDo = task("must-do", 1, { is_must_do: true });
  const done = task("done", 0);
  assert.equal(canReorderDailyTasks(todoA, todoB), true);
  assert.equal(canReorderDailyTasks(todoA, mustDo), false);
  assert.equal(canReorderDailyTasks(todoA, done), false);
  assert.equal(canReorderDailyTasks(todoA, todoA), false);

  const tasks = [todoA, done, todoB, mustDo];
  const reordered = moveDailyTaskBeforeWithinStatus(tasks, "todo-b", "todo-a");
  assert.deepEqual(sortDailyTasksByStatus(reordered).map((item) => item.id), ["must-do", "todo-b", "todo-a", "done"]);
  assert.strictEqual(moveDailyTaskBeforeWithinStatus(tasks, "todo-a", "done"), tasks);
});

test("keyboard movement stays inside the current status and must-do group", () => {
  const tasks = [task("todo-a", 1), task("done", 0), task("todo-b", 1), task("must-do", 1, { is_must_do: true })];
  const moved = moveDailyTaskWithinStatus(tasks, "todo-b", -1);
  assert.deepEqual(sortDailyTasksByStatus(moved).map((item) => item.id), ["must-do", "todo-b", "todo-a", "done"]);
  assert.strictEqual(moveDailyTaskWithinStatus(tasks, "todo-a", -1), tasks);
  assert.strictEqual(moveDailyTaskWithinStatus(tasks, "done", 1), tasks);
});

test("wake-up option is the only source of wake-up completion state", () => {
  const wakeUp = task("wake-up", 1, { task_type: "wake_up", wake_up_option: null });
  const completed = setWakeUpOption(wakeUp, "before_0710", "2026-11-05T07:00:00.000Z");

  assert.equal(completed.status, 0);
  assert.equal(completed.wake_up_option, "before_0710");
  assert.equal(completed.done_at, "2026-11-05T07:00:00.000Z");

  const corrected = setWakeUpOption(completed, "before_0720", "2026-11-05T07:05:00.000Z");
  assert.equal(corrected.status, 0);
  assert.equal(corrected.wake_up_option, "before_0720");
  assert.equal(corrected.done_at, "2026-11-05T07:00:00.000Z");

  const cleared = setWakeUpOption(corrected, null, "unused");
  assert.equal(cleared.status, 1);
  assert.equal(cleared.wake_up_option, null);
  assert.equal(cleared.done_at, null);
  assert.equal(setWakeUpOption(wakeUp, "after_0730", "2026-11-05T08:00:00.000Z").wake_up_option, "after_0730");
  const regular = task("regular", 1);
  assert.strictEqual(setWakeUpOption(regular, "before_0710", "unused"), regular);
});

test("carries unfinished regular tasks as todo while trimming duplicate titles and excluding wake-up", () => {
  const source = [
    task("pending", 1, { text: "待办", description: "保留说明", tag: 2, priority: "high" }),
    task("progress", 2, { text: "进行中任务" }),
    task("done", 0, { text: "已完成" }),
    task("wake", 1, { text: "起床", task_type: "wake_up", wake_up_option: null }),
  ];
  const target = [task("same", 1, { text: " 待办 " })];
  assert.deepEqual(getCarryOverTaskDrafts(source, target), [
    { text: "进行中任务", description: "", tag: 0, priority: "medium", is_must_do: false, status: 1 },
  ]);
});

test("finds the most recent earlier app entry for automatic carry-over", () => {
  assert.equal(getAutoCarrySourceDay(["2026-11-26", "2026-11-27"], "2026-11-30"), "2026-11-27");
  assert.equal(getAutoCarrySourceDay(["2026-11-26", "2026-11-30"], "2026-11-30"), "2026-11-26");
  assert.equal(getAutoCarrySourceDay([], "2026-11-30"), undefined);
});
