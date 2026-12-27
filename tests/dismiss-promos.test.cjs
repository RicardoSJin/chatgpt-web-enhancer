"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  matchesProPromotionText,
  normalizeWhitespace,
  start,
} = require("../src/dismiss-promos.js");

test("normalizeWhitespace normalizes promotion copy", () => {
  assert.equal(normalizeWhitespace("  获取\n ChatGPT   Pro "), "获取 ChatGPT Pro");
});

test("matches Chinese Pro promotion actions", () => {
  assert.equal(matchesProPromotionText("获取 Pro，解锁更多功能"), true);
  assert.equal(matchesProPromotionText("升级到 ChatGPT Pro"), true);
  assert.equal(matchesProPromotionText("立即订阅 Pro"), true);
});

test("matches English Pro promotion actions", () => {
  assert.equal(matchesProPromotionText("Get Pro for higher limits"), true);
  assert.equal(matchesProPromotionText("Upgrade to ChatGPT Pro"), true);
});

test("does not treat ordinary dialogs as Pro promotions", () => {
  assert.equal(matchesProPromotionText("关闭设置"), false);
  assert.equal(matchesProPromotionText("分享对话"), false);
  assert.equal(matchesProPromotionText("Pro 方案说明"), false);
});

test("page mutations are coalesced into one delayed scan", () => {
  const timers = [];
  let notify;
  let scans = 0;
  const controller = start({
    document: { documentElement: {}, querySelectorAll: () => { scans += 1; return []; } },
    MutationObserver: class { constructor(callback) { notify = callback; } observe() {} disconnect() {} },
    setTimeout: (callback, delay) => { timers.push(delay); return timers.length; },
    clearTimeout() {},
  });
  assert.equal(scans, 1);
  notify([{ type: "childList" }], {});
  notify([{ type: "characterData" }], {});
  assert.deepEqual(timers, [60, 60]);
  assert.equal(scans, 1);
  controller.disconnect();
});
