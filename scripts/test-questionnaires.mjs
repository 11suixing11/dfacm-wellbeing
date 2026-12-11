import assert from "node:assert/strict";
import { build } from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundled = await build({
  stdin: { contents: 'export * from "./src/lib/questionnaires"; export * from "./src/core/quiz/catalog"; export * from "./src/core/quiz/scoring";', resolveDir: root },
  bundle: true, write: false, format: "cjs", platform: "node", target: "node22", logLevel: "silent",
});
const moduleRecord = { exports: {} };
new Function("module", "exports", bundled.outputFiles[0].text)(moduleRecord, moduleRecord.exports);
const questionnaires = moduleRecord.exports;

function storageFixture(entries = {}) {
  const values = new Map(Object.entries(entries));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test("all 16 public questionnaires retain their scoring and bilingual result content", async () => {
  assert.equal(questionnaires.QUIZ_CATALOG.length, 16);
  assert.equal(questionnaires.INTERNAL_QUIZ_CATALOG.length, 16);
  assert.deepEqual([...questionnaires.INTERNAL_QUIZ_IDS].sort(), [...questionnaires.QUIZ_IDS].sort());
  for (const entry of questionnaires.QUIZ_CATALOG) {
    const definition = await questionnaires.loadQuizDefinition(entry.id);
    assert.ok(definition);
    for (const option of ["first", "last", "middle"]) {
      const answers = definition.questions.map((question) => option === "first" ? 0 : option === "last" ? question.options.length - 1 : Math.floor(question.options.length / 2));
      const result = questionnaires.scoreQuiz(definition, answers);
      for (const language of ["zh", "en"]) {
        const summary = questionnaires.questionnaireResult(definition, result, language);
        assert.ok(summary.title.trim(), `${entry.id}: missing ${language} result title`);
        assert.ok(summary.description.trim(), `${entry.id}: missing ${language} result description`);
        for (const dimension of summary.dimensions) assert.ok(Number.isFinite(dimension.score));
      }
    }
    assert.throws(() => questionnaires.scoreQuiz(definition, [0]));
    assert.throws(() => questionnaires.scoreQuiz(definition, definition.questions.map(() => 99)));
  }
});

test("retired questionnaires cannot be loaded through an old id", async () => {
  for (const id of ["anxiety", "enneagram", "love-language", "zodiac-match"]) {
    assert.equal(questionnaires.getQuizEntry(id), undefined);
    assert.equal(await questionnaires.loadQuizDefinition(id), null);
  }
});

test("saving partial answers keeps questionnaires and unrelated local data independent", async () => {
  const first = await questionnaires.loadQuizDefinition("animal-personality");
  const second = await questionnaires.loadQuizDefinition("emotion-regulation");
  const storage = storageFixture({ "dfacm:wellbeing:reflections:v1": "existing notes" });
  const record = { answers: first.questions.map(() => null), position: 1, savedAt: Date.now() };
  record.answers[0] = 2;
  questionnaires.saveQuestionnaireRecord(storage, first, record);
  questionnaires.saveQuestionnaireRecord(storage, second, { answers: second.questions.map(() => 0), position: 0, savedAt: Date.now() });
  assert.deepEqual(questionnaires.readQuestionnaireRecord(storage, first), { record, legacy: false });
  questionnaires.deleteQuestionnaireRecord(storage, first.id);
  assert.equal(questionnaires.readQuestionnaireRecord(storage, first), null);
  assert.ok(questionnaires.readQuestionnaireRecord(storage, second));
  assert.equal(storage.values.get("dfacm:wellbeing:reflections:v1"), "existing notes");
});

test("legacy v3 sessions and completed answers can be read without changing the source", async () => {
  const definition = await questionnaires.loadQuizDefinition("animal-personality");
  const answers = definition.questions.map(() => 0);
  const legacy = JSON.stringify({ version: 3, sessions: { [definition.id]: { answers, currentQuestion: 2, timestamp: Date.now() } }, attempts: [] });
  const storage = storageFixture({ "know-yourself:v3": legacy });
  assert.equal(questionnaires.readQuestionnaireRecord(storage, definition).legacy, true);
  assert.equal(questionnaires.readQuestionnaireRecord(storage, definition).record.position, 2);
  const saved = { answers, position: 0, savedAt: Date.now() };
  questionnaires.saveQuestionnaireRecord(storage, definition, saved);
  assert.equal(storage.values.get("know-yourself:v3"), legacy);
  assert.equal(questionnaires.readQuestionnaireRecord(storage, definition).legacy, false);
  const attempts = storageFixture({ "know-yourself:v3": JSON.stringify({ version: 3, attempts: [{ testId: definition.id, answers, timestamp: Date.now() }] }) });
  assert.equal(questionnaires.readQuestionnaireRecord(attempts, definition).legacy, true);
});

test("invalid answers, damaged storage and quota failures never overwrite existing data", async () => {
  const definition = await questionnaires.loadQuizDefinition("animal-personality");
  const record = { answers: definition.questions.map(() => 0), position: 0, savedAt: Date.now() };
  for (const raw of ["{", "null", '{"version":2,"records":{}}', '{"version":1,"records":{"animal-personality":{"answers":[99],"position":0,"savedAt":1}}}']) {
    const storage = storageFixture({ [questionnaires.QUESTIONNAIRE_STORAGE_KEY]: raw });
    assert.throws(() => questionnaires.saveQuestionnaireRecord(storage, definition, record));
    assert.equal(storage.values.get(questionnaires.QUESTIONNAIRE_STORAGE_KEY), raw);
  }
  const storage = storageFixture();
  assert.throws(() => questionnaires.saveQuestionnaireRecord(storage, definition, { ...record, answers: [99] }));
  assert.equal(storage.values.size, 0);
  assert.throws(() => questionnaires.saveQuestionnaireRecord({ getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } }, definition, record));
});
