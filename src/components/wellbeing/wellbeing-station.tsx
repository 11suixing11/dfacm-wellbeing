"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Check, CheckCheck, ChevronRight, CirclePause, Flag, HeartHandshake, Leaf, LockKeyhole, Play, RotateCcw, Trash2, Wind } from "lucide-react";
import { breathingFrame, deleteReflection, MAX_REFLECTION_LENGTH, MAX_REFLECTIONS, parseReflections, RESET_DURATION_MS, saveReflection, SCENARIOS, WELLBEING_STORAGE_KEY, type ScenarioId } from "../../lib/wellbeing";
import { RelaxationRoom } from "./relaxation-room";
import { useRestTimer } from "./use-rest-timer";
import { QuestionnaireSection } from "./questionnaire-section";
import { stationReturnTarget } from "../../lib/station-navigation";

const REFLECTION_EVENT = "dfacm:wellbeing:changed";
const PREPARATION = ["水、座位和设备已准备好", "先通读题目，再选起手题", "和队友约好读题分工与求助方式", "允许自己失误，再处理下一步"];

function subscribeToReflections(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === WELLBEING_STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(REFLECTION_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(REFLECTION_EVENT, onChange);
  };
}

function getReflectionSnapshot() {
  try { return window.localStorage.getItem(WELLBEING_STORAGE_KEY); }
  catch { return null; }
}

function getServerSnapshot() { return null; }
function announceReflectionChange() { window.dispatchEvent(new Event(REFLECTION_EVENT)); }

function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

function getReturnLocation() {
  const explicit = new URLSearchParams(window.location.search).get("returnTo");
  if (explicit) return explicit;
  try {
    const referrer = new URL(document.referrer);
    return referrer.origin === window.location.origin ? referrer.pathname + referrer.search + referrer.hash : "";
  } catch { return ""; }
}

function BreathingBreak() {
  const timer = useRestTimer(RESET_DURATION_MS);
  const { elapsed, running } = timer;
  const frame = breathingFrame(elapsed);
  const message = timer.status === "complete" ? "这一分钟结束了。可以看看身体的感受，再决定继续或休息。"
    : timer.status === "background" ? "已暂停。回来后可以按自己的节奏继续。"
    : timer.status === "other" ? "已暂停，先享受刚刚开始的休息练习吧。"
    : timer.status === "paused" ? "已暂停，也可以直接结束这次练习。"
    : timer.status === "stopped" ? "已结束练习。自然呼吸就好。" : "";

  return (
    <article className="wb-breath-card" aria-labelledby="breathing-title">
      <div className="wb-card-topline"><span><Wind size={18} aria-hidden="true" /> 即刻放松</span><span>01:00</span></div>
      <h3 id="breathing-title">先给自己一分钟。</h3>
      <p>坐稳，放松肩膀。跟随舒服的节奏，不需要屏息。</p>
      <div className={`wb-breath-orbit ${running ? `is-${frame.phase}` : "is-paused"}`}>
        <div className="wb-breath-ring" aria-hidden="true" />
        <div className="wb-breath-center">
          <span aria-live="polite">{frame.complete ? "慢慢回来" : !running ? (elapsed ? "随时继续" : "自然呼吸") : frame.phase === "inhale" ? "轻轻吸气" : "慢慢呼气"}</span>
          <strong aria-hidden="true">{running ? frame.phaseRemaining : frame.complete ? <Check size={30} /> : "4 / 6"}</strong>
          <small>{running ? "秒" : "吸气 / 呼气 · 秒"}</small>
        </div>
      </div>
      <div className="wb-timer-track" role="progressbar" aria-label="一分钟呼吸练习进度" aria-valuemin={0} aria-valuemax={60} aria-valuenow={60 - frame.remaining}><span style={{ width: `${frame.progress * 100}%` }} /></div>
      <div className="wb-breath-actions">
        <button type="button" className="wb-button wb-button-light" onClick={running ? timer.pause : timer.start}>{running ? <CirclePause size={17} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{running ? "暂停一下" : frame.complete ? "再来一分钟" : elapsed ? "继续练习" : "开始一分钟"}</button>
        <button type="button" className="wb-reset-button" onClick={timer.reset} aria-label="结束并重置呼吸练习"><RotateCcw size={18} aria-hidden="true" /></button>
        <span className="wb-timer-remaining">剩余 {frame.remaining} 秒</span>
      </div>
      <p className="wb-breath-feedback" role="status">{message || "节奏不舒服时，随时暂停，按自己的方式呼吸。"}</p>
    </article>
  );
}

export function WellbeingStation({ embedded = false, themeControl }: { embedded?: boolean; themeControl?: ReactNode }) {
  const Content = embedded ? "div" : "main";
  const returnLocation = useSyncExternalStore(subscribeToLocation, getReturnLocation, () => "");
  const returnTarget = stationReturnTarget(returnLocation) ?? { href: "/training", label: "回到训练" };
  const siteHref = (pathname: string) => embedded ? pathname : `https://dfacm.xyz${pathname}`;
  const [scenarioId, setScenarioId] = useState<ScenarioId>("stuck");
  const scenario = SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0];
  const [checked, setChecked] = useState<number[]>([]);
  const [fact, setFact] = useState("");
  const [thought, setThought] = useState("");
  const [next, setNext] = useState("");
  const [feedback, setFeedback] = useState("");
  const [clearPending, setClearPending] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const rawReflections = useSyncExternalStore(subscribeToReflections, getReflectionSnapshot, getServerSnapshot);
  const reflections = useMemo(() => parseReflections(rawReflections), [rawReflections]);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fact.trim() || !next.trim()) {
      setFeedback("请写下一条具体的事实，以及下次想尝试的一小步。");
      return;
    }
    try {
      saveReflection(window.localStorage, { id: crypto.randomUUID(), createdAt: Date.now(), scenario: scenarioId, fact: fact.trim(), thought: thought.trim(), next: next.trim() });
      announceReflectionChange(); setFact(""); setThought(""); setNext("");
      setFeedback("已保存到当前浏览器。你可以在下方回看或删除。");
    } catch (error) {
      setFeedback(error instanceof Error && error.message === "CORRUPT_REFLECTIONS"
        ? "本机记录格式异常，原记录没有被覆盖，输入文字也仍然保留。请先备份浏览器数据再处理。"
        : error instanceof Error && error.message === "REFLECTION_LIMIT"
        ? `本机已保存 ${MAX_REFLECTIONS} 条，请先整理一些旧复盘再保存。`
        : "这次没有保存成功，文字仍留在输入框。请检查浏览器是否允许本地存储。");
    }
  }

  function removeEntry(id: string) {
    try { deleteReflection(window.localStorage, id); announceReflectionChange(); setFeedback("已删除这条本机复盘。"); }
    catch { setFeedback("删除没有成功，请检查浏览器的本地存储设置。"); }
  }

  function clearEntries() {
    try {
      window.localStorage.removeItem(WELLBEING_STORAGE_KEY); announceReflectionChange(); setClearPending(false);
      setFeedback("已清空当前浏览器中的复盘。");
    } catch { setFeedback("清空没有成功，请检查浏览器的本地存储设置。"); }
  }

  return (
    <div className={`wb-shell${embedded ? " wb-shell--embedded" : ""}`} lang="zh-CN" onClick={(event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!link || !event.currentTarget.contains(link)) return;
      event.stopPropagation();
      const target = document.getElementById(link.getAttribute("href")!.slice(1));
      if (target instanceof HTMLDetailsElement && event.currentTarget.contains(target)) target.open = true;
    }}>
      {!embedded && <header className="wb-header"><div className="wb-header-inner">
        <a className="wb-brand" href="https://dfacm.xyz/" aria-label="返回 d&f算法网首页"><span className="wb-brand-symbol" aria-hidden="true">d<span>&</span>f</span><span>d&f算法网<small>练习之外，也照顾自己</small></span></a>
        <nav className="wb-nav" aria-label="休息站导航"><a href="#relax">坐一会儿</a><a href="#release">放下心事</a><a href="#play">随便玩玩</a><a href="#questionnaires">了解自己</a><a href="#more-tools">做题的感受</a></nav>
        <div className="wb-header-actions">{themeControl}<a className="wb-return" href={siteHref(returnTarget.href)}>{returnTarget.label} <ArrowUpRight size={15} aria-hidden="true" /></a></div>
      </div></header>}

      <Content id={embedded ? "wellbeing-content" : "main-content"} tabIndex={-1} className="wb-main">
        {embedded && <div className="wb-site-bar">
          <nav className="wb-breadcrumb" aria-label="当前位置"><a href="/training">算法训练</a><span aria-hidden="true">/</span><span aria-current="page">选手休息站</span></nav>
          <a className="wb-return" href={returnTarget.href}>{returnTarget.label}<ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>}
        <section className="wb-welcome" aria-labelledby="station-title">
          <div className="wb-hero-copy">
            <div className="wb-eyebrow"><span className="wb-status-dot" /> 选手休息站 <span className="wb-eyebrow-divider">/</span> A LITTLE REST</div>
            <h1 id="station-title">辛苦了，<span>先在这里歇一会儿。</span></h1>
            <p className="wb-welcome-copy">题目先放一边，什么都不用赶。听一会儿风，看看远山，或者只是安静地坐着。</p>
          </div>
          {embedded && <nav className="wb-section-nav" aria-label="休息站导航"><a href="#relax">坐一会儿</a><a href="#release">放下心事</a><a href="#play">随便玩玩</a><a href="#questionnaires">了解自己</a><a href="#more-tools" onClick={() => setToolsOpen(true)}>做题的感受</a></nav>}
        </section>

        <RelaxationRoom />

        <details id="more-tools" className="wb-optional-tools" open={toolsOpen} onToggle={(event) => setToolsOpen(event.currentTarget.open)}>
          <summary>如果你还想聊聊做题的事<span>情境建议、呼吸放松、赛前准备和本机复盘</span></summary>
          {toolsOpen && <div className="wb-optional-content">
        <section id="reset" className="wb-section" aria-labelledby="reset-title">
          <div className="wb-section-heading"><div><span className="wb-section-number">照顾此刻的感受</span><h2 id="reset-title">现在，哪种感觉更接近你？</h2></div><p>不用给状态打分，选一个就好。</p></div>
          <div className="wb-scenarios" role="group" aria-label="选择当前遇到的情境">
            {SCENARIOS.map((item) => <button type="button" key={item.id} className={`wb-scenario ${scenarioId === item.id ? "is-selected" : ""}`} aria-pressed={scenarioId === item.id} onClick={() => { setScenarioId(item.id); setFeedback(""); }}><span className="wb-scenario-code">{item.code}</span><strong>{item.label}</strong><small>{item.short}</small><ChevronRight size={17} aria-hidden="true" /></button>)}
          </div>
          <div className="wb-tool-grid">
            <article className="wb-guidance" aria-labelledby="guidance-title"><div className="wb-card-topline"><span><Leaf size={17} aria-hidden="true" /> {scenario.label}的时候</span><span>一个小建议</span></div>
              <div aria-live="polite" aria-atomic="true"><h3 id="guidance-title">{scenario.title}</h3><p className="wb-guidance-reminder">{scenario.reminder}</p><ol className="wb-steps">{scenario.steps.map((step, index) => <li key={step.title}><span className="wb-step-number">{index + 1}</span><div><h4>{step.title}</h4><p>{step.detail}</p></div></li>)}</ol></div>
              <a className="wb-text-link" href="#reflection" onClick={() => { if (!next.trim()) setNext(scenario.next); }}>把下一步写下来 <ArrowRight size={16} aria-hidden="true" /></a>
            </article><BreathingBreak />
          </div>
        </section>

        <section className="wb-preparation" aria-labelledby="preparation-title">
          <div className="wb-preparation-intro"><span className="wb-section-number"><Flag size={16} aria-hidden="true" /> 赛前的小小约定</span><h2 id="preparation-title">不用保证发挥完美。<br />准备一个能执行的开场。</h2><p>清单只帮助你准备，不保存完成率，也没有连续打卡。</p></div>
          <div className="wb-checklist">{PREPARATION.map((item, index) => <label key={item} className={checked.includes(index) ? "is-checked" : ""}><input type="checkbox" aria-label={item} checked={checked.includes(index)} onChange={() => setChecked((current) => current.includes(index) ? current.filter((value) => value !== index) : [...current, index])} /><span className="wb-check-square" aria-hidden="true">{checked.includes(index) && <Check size={14} />}</span><span>{item}</span></label>)}<span className="wb-checklist-caption">{checked.length === PREPARATION.length ? "准备好了。带着你自己的节奏出发。" : "选你需要的几项就好。"}</span></div>
        </section>

        <section id="reflection" className="wb-section" aria-labelledby="reflection-title">
          <div className="wb-section-heading"><div><span className="wb-section-number">留给自己</span><h2 id="reflection-title">复盘这件事，不是否定自己。</h2></div><span className="wb-local-label"><LockKeyhole size={14} aria-hidden="true" /> 仅保存在当前浏览器</span></div>
          <div className="wb-reflection-grid">
            <div className="wb-reflection-intro"><BookOpen size={25} strokeWidth={1.5} aria-hidden="true" /><h3>把事实、想法和下一步，<br />分开写下来。</h3><p>不急着解释整场比赛。只记录你愿意留下的一件事，也给下次的自己一个小建议。</p><div className="wb-context"><span>当前情境</span><strong>{scenario.label}</strong><a href="#reset">换一个 <ArrowUpRight size={14} aria-hidden="true" /></a></div><p className="wb-privacy-note">点击保存才会写入本机，未保存文字刷新后会丢失。共用电脑上其他使用者可能看到本机记录，请及时删除。清理浏览器数据也会删除记录。</p></div>
            <form className="wb-reflection-form" onSubmit={handleSave}>
              <label htmlFor="reflection-fact"><span><b>发生了什么</b><small>只写能观察到的事实</small></span><textarea id="reflection-fact" value={fact} onChange={(event) => setFact(event.target.value)} maxLength={MAX_REFLECTION_LENGTH} required placeholder="比如：B 题调了 40 分钟，最后发现漏了一个边界。" rows={2} /></label>
              <label htmlFor="reflection-thought"><span><b>我当时怎么想、怎么感受</b><small>可选，承认情绪就好</small></span><textarea id="reflection-thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={MAX_REFLECTION_LENGTH} placeholder="比如：很懊恼，担心自己拖了队友的后腿。" rows={2} /></label>
              <label htmlFor="reflection-next"><span><b>下次，我想试一个小改变</b><small>选自己能控制的一步</small></span><textarea id="reflection-next" value={next} onChange={(event) => setNext(event.target.value)} maxLength={MAX_REFLECTION_LENGTH} required placeholder="比如：调试超过 15 分钟时，请队友一起检查。" rows={2} /></label>
              {/* This form saves locally; Hydro's document-level submit click throttle must not intercept subsequent saves. */}
              <div className="wb-form-actions"><span>每项最多 {MAX_REFLECTION_LENGTH} 字</span><button type="submit" className="wb-button wb-button-primary" onClick={(event) => event.stopPropagation()}><CheckCheck size={16} aria-hidden="true" /> 保存给自己</button></div>
            </form>
          </div>
          <p className="wb-feedback" role="status">{feedback}</p>
          <div className="wb-records"><div className="wb-records-heading"><h3>留给自己的记录 <span>{reflections.length}</span></h3>{reflections.length > 0 && <button type="button" className="wb-subtle-button" onClick={() => setClearPending(true)}>清空本机记录</button>}</div>
            {clearPending && <div className="wb-clear-confirm" role="group" aria-label="确认清空本机记录"><span>确定清空当前浏览器的全部复盘？清空后无法恢复。</span><button type="button" onClick={clearEntries}>确认清空</button><button type="button" onClick={() => setClearPending(false)}>取消</button></div>}
            {reflections.length === 0 ? <p className="wb-empty">这里还没有记录。不必为了填满它而写，想留下时再来。</p> : <div className="wb-record-list">{reflections.map((entry) => <article key={entry.id} className="wb-record"><div className="wb-record-meta"><span>{SCENARIOS.find((item) => item.id === entry.scenario)?.label}</span><time dateTime={new Date(entry.createdAt).toISOString()}>{new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(entry.createdAt)}</time><button type="button" onClick={() => removeEntry(entry.id)} aria-label={`删除这条「${entry.fact.slice(0, 16)}」复盘`}><Trash2 size={15} aria-hidden="true" /></button></div><dl><div><dt>事实</dt><dd>{entry.fact}</dd></div>{entry.thought && <div><dt>感受</dt><dd>{entry.thought}</dd></div>}<div><dt>下一步</dt><dd>{entry.next}</dd></div></dl></article>)}</div>}
          </div>
        </section>

        <section id="support" className="wb-support" aria-labelledby="support-title"><span className="wb-support-icon"><HeartHandshake size={28} strokeWidth={1.4} aria-hidden="true" /></span><div><h2 id="support-title">有些时候，找个人一起面对。</h2><p>可以和队友、教练或信任的人说说。如果困扰持续影响睡眠、饮食和学习，可以联系学校心理中心或专业人员。这里提供日常调节与自我记录，不能代替心理咨询或诊疗。</p></div><a href={siteHref("/discuss")} className="wb-text-link">去社区聊聊 <ArrowUpRight size={16} aria-hidden="true" /></a><small>社区内容可能公开，个人隐私更适合私下交流。</small></section>
          </div>}
        </details>
        <QuestionnaireSection />
        {!embedded && <footer className="wb-footer"><a href="https://dfacm.xyz/">d&f算法网 <span>· 选手休息站</span></a><p>每个人都能在算法竞赛这条路上，找到属于自己的 final。</p><span>慢一点，也没关系。</span></footer>}
      </Content>
    </div>
  );
}
