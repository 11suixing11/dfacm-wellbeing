"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Save, Trash2 } from "lucide-react";
import { loadQuizDefinition, QUIZ_CATALOG } from "../../core/quiz/catalog";
import { scoreQuiz } from "../../core/quiz/scoring";
import type { Lang, QuizDefinition, QuizResult } from "../../core/quiz/types";
import { deleteQuestionnaireRecord, questionnaireResult, readQuestionnaireRecord, saveQuestionnaireRecord } from "../../lib/questionnaires";

function Questionnaire({ definition, onClose }: { definition: QuizDefinition; onClose: () => void }) {
  const [language, setLanguage] = useState<Lang>("zh");
  const [answers, setAnswers] = useState<(number | null)[]>(() => definition.questions.map(() => null));
  const [position, setPosition] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [feedback, setFeedback] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const question = definition.questions[position];
  const answered = answers.filter((answer) => answer !== null).length;
  const text = language === "zh";
  const trust = QUIZ_CATALOG.find((entry) => entry.id === definition.id)?.trust;

  function restore() {
    try {
      const saved = readQuestionnaireRecord(window.localStorage, definition);
      if (!saved) { setFeedback(text ? "本机还没有这份问卷的记录。" : "No saved response in this browser."); return; }
      setAnswers(saved.record.answers); setPosition(saved.record.position);
      setResult(saved.record.answers.every((answer) => answer !== null) ? scoreQuiz(definition, saved.record.answers as number[]) : null);
      setFeedback(saved.legacy ? text ? "已读取旧版保存的本机回答，原数据没有改动。需要时可另存到休息站。" : "Restored an older response without changing the original. You can save a copy in this break room." : text ? "已读取本机记录。" : "Saved response restored.");
    } catch { setFeedback(text ? "读取失败，原记录没有被覆盖。请检查本机存储或先备份数据。" : "Could not read the saved response. Existing data was preserved."); }
  }

  function save() {
    try {
      saveQuestionnaireRecord(window.localStorage, definition, { answers, position, savedAt: Date.now() });
      setFeedback(text ? "已保存到当前浏览器。共用设备时，其他使用者也可能看到。" : "Saved in this browser. Other people using this device may see it.");
    } catch { setFeedback(text ? "没有保存成功，当前回答仍在页面中；原有记录没有被覆盖。" : "Could not save. Your responses remain on this page and existing data was preserved."); }
  }

  function complete() {
    const missing = answers.findIndex((answer) => answer === null);
    if (missing !== -1) { setPosition(missing); setFeedback(text ? "还有未回答的问题，按自己的节奏继续就好。" : "Some questions are unanswered. Take your time."); return; }
    try { setResult(scoreQuiz(definition, answers as number[])); setFeedback(""); }
    catch { setFeedback(text ? "暂时无法整理结果，回答仍然保留，可以稍后重试。" : "Could not calculate the result. Your responses are still here."); }
    heading.current?.focus();
  }

  const summary = result ? questionnaireResult(definition, result, language) : null;
  return <article className="wb-questionnaire" lang={text ? "zh-CN" : "en"} aria-labelledby="questionnaire-title">
    <div className="wb-questionnaire-toolbar"><button type="button" className="wb-text-link" onClick={onClose}><ArrowLeft size={16} aria-hidden="true" />{text ? "返回问卷列表" : "All questionnaires"}</button><button type="button" className="wb-subtle-button" onClick={() => setLanguage(text ? "en" : "zh")}>{text ? "English" : "中文"}</button></div>
    <h3 id="questionnaire-title" tabIndex={-1} ref={heading}>{definition.title[language]}</h3>
    <p>{definition.description[language]}</p>
    {trust && <p className="wb-privacy-note">{trust.source[language]} {trust.limitations[language]}</p>}
    {summary ? <section className="wb-questionnaire-result" aria-label={text ? "这次的问卷结果" : "Your result"}>
      <span className="wb-soft-label">{text ? "这次回答里的线索" : "Clues from this response"}</span><h4>{summary.title}</h4><p>{summary.description}</p>
      {summary.context && summary.context !== summary.description && <p>{summary.context}</p>}
      <dl className="wb-questionnaire-dimensions">{summary.dimensions.map((dimension) => <div key={dimension.name}><dt>{dimension.name}</dt><dd><strong>{Math.round(dimension.score)}%</strong>{dimension.description && <p>{dimension.description}</p>}</dd></div>)}</dl>
      {summary.suggestions.length > 0 && <ul>{summary.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}</ul>}
      <p className="wb-privacy-note">{text ? "结果是一次自我观察，不能定义你，也不代替心理咨询或诊疗。" : "This is a reflection, not a fixed identity, diagnosis, or treatment."}</p>
      <button type="button" className="wb-text-link" onClick={() => setResult(null)}><RotateCcw size={16} aria-hidden="true" />{text ? "回看或修改回答" : "Review responses"}</button>
    </section> : <form className="wb-questionnaire-form" onSubmit={(event) => { event.preventDefault(); if (position === answers.length - 1) complete(); else { setPosition(position + 1); setFeedback(""); } }}>
      <div className="wb-questionnaire-progress"><span>{text ? `第 ${position + 1} / ${answers.length} 题` : `Question ${position + 1} / ${answers.length}`}</span><span>{text ? `已回答 ${answered} 题` : `${answered} answered`}</span></div>
      <progress max={answers.length} value={answered} aria-label={text ? "问卷回答进度" : "Questionnaire progress"} />
      <fieldset key={`${position}-${language}`}><legend>{question.prompt[language]}</legend><div className="wb-questionnaire-options">{question.options.map((option, index) => <label key={option.id} className={answers[position] === index ? "is-selected" : ""}><input type="radio" name={`question-${question.id}`} value={index} aria-label={option.label[language]} checked={answers[position] === index} onChange={() => { setAnswers((current) => current.map((answer, answerIndex) => answerIndex === position ? index : answer)); setFeedback(""); }} /><span>{option.label[language]}</span></label>)}</div></fieldset>
      <div className="wb-questionnaire-actions"><button type="button" className="wb-button wb-button-light" disabled={position === 0} onClick={() => { setPosition(position - 1); setFeedback(""); }}><ArrowLeft size={16} aria-hidden="true" />{text ? "上一题" : "Previous"}</button><button type="submit" className="wb-button wb-button-primary" onClick={(event) => event.stopPropagation()} disabled={answers[position] === null}>{position === answers.length - 1 ? <Check size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}{position === answers.length - 1 ? text ? "看看结果" : "View result" : text ? "下一题" : "Next"}</button></div>
    </form>}
    <div className="wb-questionnaire-local"><button type="button" className="wb-text-link" onClick={save}><Save size={16} aria-hidden="true" />{text ? "保存本机回答" : "Save on this device"}</button><button type="button" className="wb-text-link" onClick={restore}>{text ? "读取本机回答" : "Restore saved response"}</button><button type="button" className="wb-subtle-button" onClick={() => { if (!window.confirm(text ? "删除休息站保存的这份问卷回答？当前页面和原仓库数据会保留。" : "Delete the response saved by the break room? Current responses and original data will be kept.")) return; try { deleteQuestionnaireRecord(window.localStorage, definition.id); setFeedback(text ? "已删除休息站保存的这份回答。" : "Saved response deleted."); } catch { setFeedback(text ? "删除失败，请检查本机存储设置。" : "Could not delete the saved response."); } }}><Trash2 size={15} aria-hidden="true" />{text ? "删除本机保存" : "Delete saved response"}</button></div>
    <p className="wb-feedback" role="status">{feedback}</p><p className="wb-privacy-note">{text ? "只在点击保存后写入当前浏览器，不上传、不公开、不与账号同步。每份问卷保留最近一次保存；未保存的回答在离开或收起问卷后清除。" : "Responses are saved in this browser only when you choose. They are not uploaded, published, or synced. Each questionnaire keeps the latest save; unsaved responses are cleared when you leave or close it."}</p>
  </article>;
}

export default function QuestionnaireRoom({ initialId = "" }: { initialId?: string }) {
  const [definition, setDefinition] = useState<QuizDefinition | null>(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const request = useRef(0);

  useEffect(() => {
    if (!initialId) return;
    let active = true;
    loadQuizDefinition(initialId).then((quiz) => {
      if (!active) return;
      if (quiz) setDefinition(quiz); else setError("这份问卷暂时无法打开，请从列表重新选择。");
    }).catch(() => { if (active) setError("问卷加载失败，请稍后重新选择。"); });
    return () => { active = false; request.current += 1; };
  }, [initialId]);

  async function choose(id: string) {
    const pending = ++request.current;
    setLoading(id); setError("");
    try {
      const quiz = await loadQuizDefinition(id);
      if (pending !== request.current) return;
      if (!quiz) throw new Error("QUESTIONNAIRE_UNAVAILABLE");
      setDefinition(quiz);
    } catch { if (pending === request.current) setError("问卷加载失败，请检查连接后重试，当前休息功能仍可使用。"); }
    finally { if (pending === request.current) setLoading(""); }
  }

  if (definition) return <Questionnaire key={definition.id} definition={definition} onClose={() => { request.current += 1; setDefinition(null); setLoading(""); }} />;
  const topics = [...new Map(QUIZ_CATALOG.map((entry) => [entry.topic.id, entry.topic])).values()];
  return <div className="wb-questionnaire-catalog" aria-busy={Boolean(loading)}>
    <p>{QUIZ_CATALOG.length} 份自我探索问卷，没有正确答案。挑一份感兴趣的就好，也可以随时回去休息。</p>
    {topics.map((topic) => <section key={topic.id} aria-labelledby={`questionnaire-topic-${topic.id}`}><h3 id={`questionnaire-topic-${topic.id}`}>{topic.label.zh}</h3><div className="wb-questionnaire-grid">{QUIZ_CATALOG.filter((entry) => entry.topic.id === topic.id).map((entry) => <button type="button" key={entry.id} className="wb-questionnaire-card" disabled={Boolean(loading)} onClick={() => choose(entry.id)}><span aria-hidden="true">{entry.icon}</span><strong>{entry.title.zh}</strong><p>{entry.description.zh}</p><small>{entry.questions} 题 · 约 {entry.duration} 分钟</small><small>{entry.trust.label.zh}</small></button>)}</div></section>)}
    <p role="status">{loading ? "正在打开问卷…" : error}</p>
  </div>;
}
