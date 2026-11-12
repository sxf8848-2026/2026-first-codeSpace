import nodemailer from "nodemailer";

export const REMINDER_TIME_ZONE = "Asia/Shanghai";
const REMINDER_HOUR_UTC = 13;

const priorityLabels = {
  high: "高",
  medium: "中",
  low: "低",
};

export function getShanghaiDateKey(now = new Date()) {
  const parts = getShanghaiDateParts(now);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function nextReminderAt(now = new Date()) {
  const parts = getShanghaiDateParts(now);
  let target = Date.UTC(parts.year, parts.month - 1, parts.day, REMINDER_HOUR_UTC, 0, 0, 0);
  if (now.getTime() >= target) target += 24 * 60 * 60 * 1000;
  return new Date(target);
}

export function getMailConfig(env = process.env) {
  const user = envValue(env, "TODO_SMTP_USER");
  const pass = envValue(env, "TODO_SMTP_PASS");
  const to = envValue(env, "TODO_MAIL_TO");
  return user && pass && to ? { user, pass, to } : null;
}

export function buildDailyTodoEmail(todos, tags, day) {
  const tasks = todos[day] ?? [];
  const mustDo = tasks.filter((task) => task.is_must_do && task.status !== 0);
  const inProgress = tasks.filter((task) => !task.is_must_do && task.status === 2);
  const pending = tasks.filter((task) => !task.is_must_do && task.status === 1);
  const openCount = mustDo.length + inProgress.length + pending.length;
  if (!openCount) return null;

  const sections = [
    "你好，今天还有每日待办需要关注。",
    "",
    ...formatSection("必做", mustDo, tags),
    ...formatSection("进行中", inProgress, tags),
    ...formatSection("未完成", pending, tags),
  ].filter(Boolean);

  return {
    openCount,
    subject: `每日待办提醒｜${day}｜${openCount} 项未完成${mustDo.length ? `｜${mustDo.length} 项必做` : ""}`,
    text: sections.join("\n"),
  };
}

export async function sendDailyTodoReminder({ todos, tags, day, env = process.env, sendMail }) {
  const email = buildDailyTodoEmail(todos, tags, day);
  if (!email) return { status: "skipped-empty" };

  const config = getMailConfig(env);
  if (!config) return { status: "skipped-config" };

  try {
    const deliver = sendMail ?? createQqSmtpSender(config);
    await deliver({ from: config.user, to: config.to, subject: email.subject, text: email.text });
    return { status: "sent", openCount: email.openCount };
  } catch (error) {
    return {
      status: "failed",
      error: error instanceof Error ? error.message : "未知发送错误",
    };
  }
}

export function startDailyTodoReminder({ loadTodos, loadPrefs, env = process.env, clock = () => new Date(), setTimer = setTimeout, clearTimer = clearTimeout, logger = console }) {
  let timer = null;
  let stopped = false;

  if (!getMailConfig(env)) {
    logger.warn("[邮件提醒] 未配置 TODO_SMTP_USER、TODO_SMTP_PASS 或 TODO_MAIL_TO，定时检查将跳过发送。");
  }

  const scheduleNext = () => {
    if (stopped) return;
    const nextRun = nextReminderAt(clock());
    const expectedDay = getShanghaiDateKey(nextRun);
    timer = setTimer(() => void run(expectedDay), Math.max(0, nextRun.getTime() - clock().getTime()));
    logger.info(`[邮件提醒] 已安排 ${expectedDay} 21:00（北京时间）检查。`);
  };

  const run = async (expectedDay) => {
    try {
      if (getShanghaiDateKey(clock()) !== expectedDay) {
        logger.info("[邮件提醒] 已错过预定时间，本次不补发。");
        return;
      }
      const [todoData, prefs] = await Promise.all([loadTodos(), loadPrefs()]);
      const result = await sendDailyTodoReminder({
        todos: todoData.todos,
        tags: prefs.tags,
        day: expectedDay,
        env,
      });
      logReminderResult(logger, result, expectedDay);
    } catch (error) {
      logger.error(`[邮件提醒] 检查失败：${error instanceof Error ? error.message : "未知错误"}`);
    } finally {
      scheduleNext();
    }
  };

  scheduleNext();
  return () => {
    stopped = true;
    if (timer !== null) clearTimer(timer);
  };
}

function getShanghaiDateParts(now) {
  const values = new Intl.DateTimeFormat("en-CA", {
    timeZone: REMINDER_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const parts = Object.fromEntries(values.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) };
}

function formatSection(title, tasks, tags) {
  if (!tasks.length) return [];
  return [
    `${title}（${tasks.length}）`,
    ...tasks.flatMap((task) => {
      const tagName = tags.find((tag) => tag.id === task.tag)?.name ?? "未分类";
      const priority = priorityLabels[task.priority] ?? "中";
      const details = [`- ${task.text}（${priority}优先级 · ${tagName}）`];
      if (task.description.trim()) details.push(`  说明：${task.description.trim()}`);
      return details;
    }),
    "",
  ];
}

function envValue(env, key) {
  return typeof env[key] === "string" ? env[key].trim() : "";
}

function createQqSmtpSender(config) {
  const transporter = nodemailer.createTransport({
    host: "smtp.qq.com",
    port: 465,
    secure: true,
    auth: { user: config.user, pass: config.pass },
  });
  return (message) => transporter.sendMail(message);
}

function logReminderResult(logger, result, day) {
  if (result.status === "sent") {
    logger.info(`[邮件提醒] ${day} 已发送，包含 ${result.openCount} 项待办。`);
  } else if (result.status === "skipped-empty") {
    logger.info(`[邮件提醒] ${day} 没有未完成或进行中任务，不发送邮件。`);
  } else if (result.status === "skipped-config") {
    logger.warn("[邮件提醒] 邮件配置不完整，未发送邮件。");
  } else {
    logger.error(`[邮件提醒] 发送失败：${result.error}`);
  }
}
