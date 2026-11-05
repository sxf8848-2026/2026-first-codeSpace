import assert from "node:assert/strict";
import test from "node:test";
import {
  getAiAnimeDramaGenres,
  getVisibleAiAnimeDramas,
  normalizeAiAnimeDramas,
} from "../src/services/aiAnimeDramas.ts";

const dramas = [
  {
    id: "science-fiction",
    title: "未来城",
    genre: "科幻",
    watched_on: "2026-11-03",
    source: "抖音",
    url: "",
    recommendation: "世界观完整",
    created_at: "2026-11-03T08:00:00.000Z",
    updated_at: "2026-11-03T08:00:00.000Z",
  },
  {
    id: "suspense",
    title: "谜案",
    genre: "悬疑",
    watched_on: "2026-11-02",
    source: "小红书",
    url: "",
    recommendation: "节奏紧凑",
    created_at: "2026-11-02T08:00:00.000Z",
    updated_at: "2026-11-02T08:00:00.000Z",
  },
  {
    id: "unknown-date-new",
    title: "无日期新剧",
    genre: "科幻",
    watched_on: "",
    source: "",
    url: "",
    recommendation: "值得推荐",
    created_at: "2026-11-04T08:00:00.000Z",
    updated_at: "2026-11-04T08:00:00.000Z",
  },
  {
    id: "unknown-date-old",
    title: "无日期旧剧",
    genre: "",
    watched_on: "",
    source: "",
    url: "",
    recommendation: "适合周末看",
    created_at: "2026-11-01T08:00:00.000Z",
    updated_at: "2026-11-01T08:00:00.000Z",
  },
];

test("orders watched AI dramas by watched date, then keeps undated records after them", () => {
  const visible = getVisibleAiAnimeDramas(dramas);
  assert.deepEqual(visible.map((record) => record.id), [
    "science-fiction",
    "suspense",
    "unknown-date-new",
    "unknown-date-old",
  ]);
  assert.deepEqual(dramas.map((record) => record.id), [
    "science-fiction",
    "suspense",
    "unknown-date-new",
    "unknown-date-old",
  ]);
});

test("filters AI dramas by keyword and genre together", () => {
  assert.deepEqual(getVisibleAiAnimeDramas(dramas, "完整").map((record) => record.id), ["science-fiction"]);
  assert.deepEqual(getVisibleAiAnimeDramas(dramas, "小红书").map((record) => record.id), ["suspense"]);
  assert.deepEqual(getVisibleAiAnimeDramas(dramas, "", "科幻").map((record) => record.id), ["science-fiction", "unknown-date-new"]);
  assert.deepEqual(getVisibleAiAnimeDramas(dramas, "无日期", "科幻").map((record) => record.id), ["unknown-date-new"]);
  assert.deepEqual(getAiAnimeDramaGenres(dramas), ["科幻", "悬疑"]);
});

test("normalizes legacy AI drama records and fills missing timestamps", () => {
  const normalized = normalizeAiAnimeDramas([
    {
      title: " 星河漫剧 ",
      genre: " 科幻 ",
      watched_on: "2026-02-30",
      source: " 抖音 ",
      url: " https://example.com ",
      recommendation: " 很好看 ",
      created_at: "2026-11-03T08:00:00.000Z",
    },
  ], () => "generated-id", () => "2026-11-04T08:00:00.000Z");

  assert.deepEqual(normalized, [{
    id: "generated-id",
    title: "星河漫剧",
    genre: "科幻",
    watched_on: "",
    source: "抖音",
    url: "https://example.com",
    recommendation: "很好看",
    created_at: "2026-11-03T08:00:00.000Z",
    updated_at: "2026-11-03T08:00:00.000Z",
  }]);
});
