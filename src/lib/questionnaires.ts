import type { Lang, QuizDefinition, QuizResult } from "../core/quiz/types";
import { getResultKey, getScoreBand } from "../core/quiz/scoring";

export const QUESTIONNAIRE_STORAGE_KEY = "dfacm:wellbeing:questionnaires:v1";

export interface QuestionnaireRecord {
  answers: (number | null)[];
  position: number;
  savedAt: number;
}

interface QuestionnaireSnapshot {
  version: 1;
  records: Record<string, QuestionnaireRecord>;
}

type QuestionnaireStorage = Pick<Storage, "getItem" | "setItem">;

function readRecords(storage: QuestionnaireStorage): QuestionnaireSnapshot {
  const raw = storage.getItem(QUESTIONNAIRE_STORAGE_KEY);
  if (raw === null) return { version: 1, records: {} };
  const data = JSON.parse(raw) as QuestionnaireSnapshot;
  if (!data || data.version !== 1 || !data.records || typeof data.records !== "object" || Array.isArray(data.records)) throw new Error("CORRUPT_QUESTIONNAIRES");
  for (const [id, record] of Object.entries(data.records)) {
    if (!/^[a-z0-9-]+$/.test(id) || !record || !Array.isArray(record.answers)
      || !record.answers.length || record.answers.length > 200
      || !record.answers.every((answer) => answer === null || Number.isInteger(answer) && answer >= 0 && answer < 20)
      || !Number.isInteger(record.position) || record.position < 0 || record.position >= record.answers.length
      || !Number.isFinite(record.savedAt) || record.savedAt <= 0) throw new Error("CORRUPT_QUESTIONNAIRES");
  }
  return data;
}

export function validateQuestionnaireRecord(value: unknown, definition: QuizDefinition): QuestionnaireRecord | null {
  if (!value || typeof value !== "object") return null;
  const record = value as QuestionnaireRecord;
  if (!Array.isArray(record.answers) || record.answers.length !== definition.questions.length
    || !record.answers.every((answer, index) => answer === null || Number.isInteger(answer) && answer >= 0 && answer < definition.questions[index].options.length)
    || !Number.isInteger(record.position) || record.position < 0 || record.position >= definition.questions.length
    || !Number.isFinite(record.savedAt) || record.savedAt <= 0) return null;
  return { answers: [...record.answers], position: record.position, savedAt: record.savedAt };
}

export function readQuestionnaireRecord(storage: QuestionnaireStorage, definition: QuizDefinition) {
  const record = readRecords(storage).records[definition.id];
  if (record) {
    const valid = validateQuestionnaireRecord(record, definition);
    if (!valid) throw new Error("CORRUPT_QUESTIONNAIRES");
    return { record: valid, legacy: false };
  }
  try {
    const legacy = JSON.parse(storage.getItem("know-yourself:v3") ?? "null");
    if (legacy?.version !== 3) return null;
    const session = legacy.sessions?.[definition.id];
    if (session && Date.now() - session.timestamp < 86_400_000) {
      const valid = validateQuestionnaireRecord({ answers: session.answers, position: session.currentQuestion, savedAt: session.timestamp }, definition);
      if (valid) return { record: valid, legacy: true };
    }
    const attempts: { testId?: string; answers?: unknown; timestamp?: number }[] = Array.isArray(legacy.attempts) ? legacy.attempts : [];
    const latest = attempts.filter((attempt) => attempt?.testId === definition.id && typeof attempt.timestamp === "number")
      .sort((left, right) => (right.timestamp ?? 0) - (left.timestamp ?? 0));
    for (const attempt of latest) {
      const valid = validateQuestionnaireRecord({ answers: attempt.answers, position: 0, savedAt: attempt.timestamp }, definition);
      if (valid && valid.answers.every((answer) => answer !== null)) return { record: valid, legacy: true };
    }
  } catch { return null; }
  return null;
}

export function saveQuestionnaireRecord(storage: QuestionnaireStorage, definition: QuizDefinition, record: QuestionnaireRecord) {
  const valid = validateQuestionnaireRecord(record, definition);
  if (!valid) throw new Error("INVALID_QUESTIONNAIRE");
  const snapshot = readRecords(storage);
  snapshot.records[definition.id] = valid;
  storage.setItem(QUESTIONNAIRE_STORAGE_KEY, JSON.stringify(snapshot));
}

export function deleteQuestionnaireRecord(storage: QuestionnaireStorage, id: string) {
  const snapshot = readRecords(storage);
  delete snapshot.records[id];
  storage.setItem(QUESTIONNAIRE_STORAGE_KEY, JSON.stringify(snapshot));
}

export function questionnaireResult(definition: QuizDefinition, result: QuizResult, language: Lang) {
  const key = getResultKey(result);
  const content = definition.resultContent;
  const type = content.types?.[key]?.[language];
  const narrative = (content.narrative?.[key] ?? content.narrative?.default)?.[language];
  const archetype = content.archetypes?.[key];
  const band = getScoreBand(definition, result);
  const dimensions = (result.dimensions ?? Object.entries(result.percentages ?? {}).map(([name, score]) => ({ name, zh: name, score })))
    .map((dimension) => ({
      name: language === "zh" ? content.dimensions?.[dimension.name]?.zh ?? dimension.zh : content.dimensions?.[dimension.name]?.name ?? dimension.name,
      score: dimension.score,
      description: content.dimensions?.[dimension.name]?.observation?.[language]
        ?? (language === "zh" ? content.dimensions?.[dimension.name]?.description : content.dimensions?.[dimension.name]?.descriptionEn),
    }));
  return {
    title: band?.title[language] ?? type?.title ?? type?.name ?? (language === "zh" ? archetype?.title_zh : archetype?.title_en) ?? narrative?.hero ?? (key || definition.title[language]),
    description: band?.description[language] ?? type?.description ?? (language === "zh" ? archetype?.desc_zh : archetype?.desc_en) ?? narrative?.description ?? definition.description[language],
    context: narrative?.description,
    suggestions: band?.suggestions?.[language] ?? narrative?.scenes ?? type?.strengths ?? [],
    dimensions,
  };
}
