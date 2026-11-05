import assert from "node:assert/strict";
import test from "node:test";
import { getDefaultTaskType, normalizeWakeUpState, shouldMigrateWakeUpTask } from "../src/services/wakeUpTasks.ts";

test("marks only the built-in wake-up default and keeps its identity after rename", () => {
  assert.equal(getDefaultTaskType({ text: "起床" }), "wake_up");
  assert.equal(getDefaultTaskType({ text: "早起", task_type: "wake_up" }), "wake_up");
  assert.equal(getDefaultTaskType({ text: "普通任务" }), undefined);
});

test("migrates legacy wake-up tasks only from 2026-11-05 onward", () => {
  assert.equal(shouldMigrateWakeUpTask(46, "2026-11-04", "起床"), false);
  assert.equal(shouldMigrateWakeUpTask(46, "2026-11-05", "起床"), true);
  assert.equal(shouldMigrateWakeUpTask(46, "2026-11-06", "普通任务"), false);
  assert.equal(shouldMigrateWakeUpTask(47, "2026-11-05", "起床"), false);
});

test("normalizes wake-up state from its selected option", () => {
  assert.equal(normalizeWakeUpState({}, false, "unused"), null);
  assert.deepEqual(normalizeWakeUpState({}, true, "unused"), {
    task_type: "wake_up",
    wake_up_option: null,
    status: 1,
    done_at: null,
  });
  assert.deepEqual(normalizeWakeUpState({ task_type: "wake_up", wake_up_option: "before_0730" }, false, "2026-11-05T07:00:00.000Z"), {
    task_type: "wake_up",
    wake_up_option: "before_0730",
    status: 0,
    done_at: "2026-11-05T07:00:00.000Z",
  });
  assert.equal(normalizeWakeUpState({ task_type: "wake_up", wake_up_option: "after_0730" }, false, "2026-11-05T08:00:00.000Z")?.wake_up_option, "after_0730");
});
