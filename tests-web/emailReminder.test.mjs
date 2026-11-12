import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDailyTodoEmail,
  getMailConfig,
  getShanghaiDateKey,
  nextReminderAt,
  sendDailyTodoReminder,
} from "../server/emailReminder.mjs";

const day = "2026-11-10";
const tags = [{ id: 0, name: "未分类" }, { id: 1, name: "生活" }, { id: 2, name: "学习" }];
const configuredEnv = { TODO_SMTP_USER: "sender@qq.com", TODO_SMTP_PASS: "auth-code", TODO_MAIL_TO: "phone@example.com" };

function task(id, status, overrides = {}) {
  return { id, text: id, status, priority: "medium", tag: 0, description: "", is_must_do: false, ...overrides };
}

test("builds a daily email from in-progress and unfinished tasks only", () => {
  const email = buildDailyTodoEmail({
    [day]: [
      task("进行中任务", 2, { priority: "high", tag: 1, description: "继续推进" }),
      task("未完成任务", 1, { priority: "low", tag: 2 }),
      task("已完成任务", 0),
    ],
  }, tags, day);

  assert.equal(email.openCount, 2);
  assert.equal(email.subject, "每日待办提醒｜2026-11-10｜2 项未完成");
  assert.match(email.text, /进行中（1）/);
  assert.match(email.text, /未完成（1）/);
  assert.match(email.text, /进行中任务（高优先级 · 生活）/);
  assert.match(email.text, /说明：继续推进/);
  assert.doesNotMatch(email.text, /已完成任务/);
});

test("lists incomplete must-do tasks separately without repeating them", () => {
  const email = buildDailyTodoEmail({
    [day]: [
      task("必做任务", 2, { is_must_do: true }),
      task("普通待办", 1),
      task("已完成必做", 0, { is_must_do: true }),
    ],
  }, tags, day);

  assert.equal(email.openCount, 2);
  assert.equal(email.subject, "每日待办提醒｜2026-11-10｜2 项未完成｜1 项必做");
  assert.match(email.text, /必做（1）/);
  assert.match(email.text, /必做任务/);
  assert.match(email.text, /未完成（1）/);
  assert.equal(email.text.match(/必做任务/g)?.length, 1);
  assert.doesNotMatch(email.text, /已完成必做/);
});

test("skips email when a day has no open tasks", async () => {
  assert.equal(buildDailyTodoEmail({ [day]: [task("已完成", 0)] }, tags, day), null);
  let sent = false;
  const result = await sendDailyTodoReminder({
    todos: { [day]: [] }, tags, day, env: configuredEnv, sendMail: async () => { sent = true; },
  });
  assert.deepEqual(result, { status: "skipped-empty" });
  assert.equal(sent, false);
});

test("does not send with incomplete configuration and reports transport errors", async () => {
  assert.equal(getMailConfig({ TODO_SMTP_USER: "sender@qq.com" }), null);
  const missing = await sendDailyTodoReminder({ todos: { [day]: [task("待办", 1)] }, tags, day, env: {} });
  assert.deepEqual(missing, { status: "skipped-config" });
  const failed = await sendDailyTodoReminder({
    todos: { [day]: [task("待办", 1)] }, tags, day, env: configuredEnv,
    sendMail: async () => { throw new Error("SMTP unavailable"); },
  });
  assert.deepEqual(failed, { status: "failed", error: "SMTP unavailable" });
});

test("calculates the next 21:00 reminder in Asia/Shanghai", () => {
  const before = new Date("2026-11-10T12:59:00.000Z");
  assert.equal(getShanghaiDateKey(before), day);
  assert.equal(nextReminderAt(before).toISOString(), "2026-11-10T13:00:00.000Z");
  const atReminder = new Date("2026-11-10T13:00:00.000Z");
  assert.equal(nextReminderAt(atReminder).toISOString(), "2026-11-11T13:00:00.000Z");
});
