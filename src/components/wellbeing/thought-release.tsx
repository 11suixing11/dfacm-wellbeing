"use client";

import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowRight, Check, CirclePause, Feather, Play, X } from "lucide-react";
import { MAX_RELEASE_LENGTH, releaseFrame, RELEASE_DURATION_MS } from "../../lib/relaxation";
import { useRestTimer } from "./use-rest-timer";

export function ThoughtRelease() {
  const [thought, setThought] = useState("");
  const [carried, setCarried] = useState("");
  const [entered, setEntered] = useState(false);
  const clearCarried = useCallback(() => setCarried(""), []);
  const timer = useRestTimer(RELEASE_DURATION_MS, clearCarried);
  const frame = releaseFrame(timer.elapsed);
  useEffect(() => {
    function clearSensitiveText() {
      setThought("");
      setCarried("");
    }
    document.addEventListener("visibilitychange", clearSensitiveText);
    window.addEventListener("pagehide", clearSensitiveText);
    return () => {
      document.removeEventListener("visibilitychange", clearSensitiveText);
      window.removeEventListener("pagehide", clearSensitiveText);
    };
  }, []);
  function begin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCarried(thought.trim());
    setThought("");
    setEntered(true);
    timer.start();
  }
  function toggle() {
    if (timer.running) timer.pause();
    else timer.start();
  }
  function finish() {
    timer.reset();
    setThought("");
    setCarried("");
    setEntered(false);
  }
  const paused = entered && !timer.running && !frame.complete;
  const message = paused ? timer.status === "background" ? "已暂停。回来后，想继续再继续。" : timer.status === "other" ? "已暂停，先享受另一个休息练习。" : "停一会儿也可以，按自己的节奏继续。" : frame.message;
  return (
    <section id="release" className="wb-release" aria-labelledby="release-title">
      <div className="wb-release-intro">
        <span className="wb-soft-label"><Feather size={17} aria-hidden="true" /> 给心事一点距离</span>
        <h2 id="release-title">这一分钟，<br />先把心事放远一点。</h2>
        <p>卡住的题、没发挥好的比赛，或者说不清的烦躁。<br />可以写下一句，让它在晚风里慢慢远去。</p>
        {!entered ? <form className="wb-release-form" onSubmit={begin}>
          <label htmlFor="release-thought">此刻想暂时放下的事 <span>可选</span></label>
          <textarea id="release-thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={MAX_RELEASE_LENGTH} rows={2} placeholder="比如：今天一直没做出那道题。" autoComplete="off" spellCheck={false} />
          <button type="submit" className="wb-button wb-button-primary" onClick={(event) => event.stopPropagation()}>开始这一分钟 <ArrowRight size={16} aria-hidden="true" /></button>
          <small>不用写也可以。文字只在这次练习里，结束即清除。</small>
        </form> : <div className="wb-release-actions">
          {frame.complete ? <p className="wb-release-finished"><Check size={18} aria-hidden="true" /> 心事文字已经清除。想继续休息，也很好。</p> : <button type="button" className="wb-button wb-button-primary" onClick={toggle}>{timer.running ? <CirclePause size={17} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{timer.running ? "暂停这一分钟" : "继续这一分钟"}</button>}
          <button type="button" className="wb-text-link" onClick={finish}>{frame.complete ? "回到这里" : <><X size={16} aria-hidden="true" /> 结束并清除</>}</button>
          <small>不用努力清空大脑。自然呼吸，随时可以结束。</small>
        </div>}
      </div>
      <div className={`wb-release-sky${entered ? " is-entered" : ""}${paused ? " is-paused" : ""}${frame.complete ? " is-complete" : ""}`}>
        <span className="wb-release-kicker">A MOMENT TO LET GO</span>
        <div className="wb-release-stars" aria-hidden="true">✦<span>·</span><span>✧</span><span>·</span></div>
        <div className="wb-release-orbit" aria-hidden="true"><div className="wb-release-light" style={{
          "--wb-release-progress": frame.progress,
          opacity: 1 - frame.progress,
          transform: `translateY(${-60 * frame.progress}px) scale(${1 - 0.78 * frame.progress})`,
        } as CSSProperties}><span>{entered ? carried || (frame.complete ? "" : "此刻的心事") : "让它轻一点"}</span></div></div>
        <p className="wb-release-message" role="status" aria-atomic="true">{entered ? message : "让这盏小小的光，替你暂时收好心事。"}</p>
        <div className="wb-release-progress" role="progressbar" aria-label="一分钟放松进度" aria-valuemin={0} aria-valuemax={60} aria-valuenow={60 - frame.remaining}><span style={{ width: `${frame.progress * 100}%` }} /></div>
        <span className="wb-release-time" role="timer" aria-live="off">{frame.complete ? "慢慢回来" : entered ? `${frame.remaining} 秒 · ${paused ? "已暂停" : "不必盯着看"}` : "60 秒 · 随时可以开始"}</span>
      </div>
    </section>
  );
}
