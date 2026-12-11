import assert from "node:assert/strict";
import { test } from "node:test";
import { breathingFrame, deleteReflection, MAX_REFLECTIONS, parseReflections, saveReflection, WELLBEING_STORAGE_KEY } from "../src/lib/wellbeing.ts";

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); },
    removeItem: (key) => { data.delete(key); },
  };
}
function reflection(id, createdAt = Date.now()) {
  return { id, createdAt, scenario: "wa", fact: "连续三次提交失败", thought: "有点着急", next: "先找一个反例" };
}

test("reload keeps private notes; deleting them does not touch upstream data", () => {
  const storage = memoryStorage();
  storage.setItem("know-yourself:v3", "unrelated assessment data");
  saveReflection(storage, reflection("first", 1000));
  saveReflection(storage, reflection("second", 2000));
  assert.deepEqual(parseReflections(storage.getItem(WELLBEING_STORAGE_KEY)).map((entry) => entry.id), ["second", "first"]);
  deleteReflection(storage, "first");
  assert.equal(parseReflections(storage.getItem(WELLBEING_STORAGE_KEY)).length, 1);
  deleteReflection(storage, "second");
  assert.equal(storage.getItem(WELLBEING_STORAGE_KEY), null);
  assert.equal(storage.getItem("know-yourself:v3"), "unrelated assessment data");
});

test("storage errors are surfaced; existing notes survive failed saves", () => {
  const storage = memoryStorage();
  saveReflection(storage, reflection("existing"));
  const original = storage.getItem(WELLBEING_STORAGE_KEY);
  storage.setItem = () => { throw new Error("QuotaExceededError"); };
  assert.throws(() => saveReflection(storage, reflection("new")), /QuotaExceededError/);
  assert.equal(storage.getItem(WELLBEING_STORAGE_KEY), original);
});

test("full storage refuses a new record instead of evicting old reflections", () => {
  const storage = memoryStorage();
  for (let i = 0; i < MAX_REFLECTIONS; i++) saveReflection(storage, reflection(`note-${i}`, 1000 + i));
  const original = storage.getItem(WELLBEING_STORAGE_KEY);
  assert.throws(() => saveReflection(storage, reflection("overflow")), /REFLECTION_LIMIT/);
  assert.equal(storage.getItem(WELLBEING_STORAGE_KEY), original);
});

test("corrupt or unknown-version notes cannot be overwritten by saving", () => {
  for (const raw of ["{bad json", '{"version":2,"entries":[]}', '{"version":1,"entries":[{"id":"broken"}]}']) {
    const storage = memoryStorage();
    storage.setItem(WELLBEING_STORAGE_KEY, raw);
    assert.deepEqual(parseReflections(raw), []);
    assert.throws(() => saveReflection(storage, reflection("new")), /CORRUPT_REFLECTIONS/);
    assert.equal(storage.getItem(WELLBEING_STORAGE_KEY), raw);
  }
});

test("malformed timestamps, scenarios and overlong text do not reach the UI", () => {
  const invalid = [
    { ...reflection("invalid-date"), createdAt: 9e15 },
    { ...reflection("invalid-scene"), scenario: "diagnosis" },
    { ...reflection("invalid-text"), fact: "字".repeat(801) },
  ];
  assert.deepEqual(parseReflections(JSON.stringify({ version: 1, entries: invalid })), []);
});

test("a breathing break has six 4/6 cycles, completes and clamps invalid time", () => {
  assert.equal(breathingFrame(0).phase, "inhale");
  assert.equal(breathingFrame(3999).phase, "inhale");
  assert.equal(breathingFrame(4000).phase, "exhale");
  assert.equal(breathingFrame(10_000).phase, "inhale");
  assert.equal(breathingFrame(59_999).remaining, 1);
  assert.equal(breathingFrame(60_000).complete, true);
  assert.equal(breathingFrame(70_000).remaining, 0);
  assert.equal(breathingFrame(-10).progress, 0);
  assert.equal(breathingFrame(NaN).phaseRemaining, 4);
});
