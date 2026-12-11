"use client";

import { useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Flower2, Hand, Leaf, RotateCcw } from "lucide-react";
import { BODY_BREAKS, GROUNDING_STEPS, SMALL_NOTES } from "../../lib/relaxation";
import { RestSpace } from "./rest-space";
import { ThoughtRelease } from "./thought-release";

function BubbleBreak() {
  const [popped, setPopped] = useState<Set<number>>(() => new Set());
  return (
    <div className="wb-bubble-play">
      <p>慢慢按一按，把紧绷也松开一点。</p>
      <div className="wb-bubble-grid" role="group" aria-label="没有分数的泡泡纸">{Array.from({ length: 16 }, (_, index) => <button type="button" key={index} className={`wb-bubble ${popped.has(index) ? "is-popped" : ""}`} aria-label={`按下第 ${index + 1} 个泡泡`} aria-pressed={popped.has(index)} onClick={() => setPopped((current) => new Set(current).add(index))}><span /></button>)}</div>
      <div className="wb-play-footer"><span role="status">{popped.size === 16 ? "安静下来啦。换一张，或就到这里。" : "没有分数，按几个就好。"}</span><button type="button" className="wb-text-link" onClick={() => setPopped(new Set())}><RotateCcw size={15} aria-hidden="true" /> 换一张</button></div>
    </div>
  );
}

const PETAL_COLORS = [{ label: "暖杏", color: "#e7b58d" }, { label: "鼠尾草绿", color: "#96af95" }, { label: "浅紫", color: "#b9accd" }, { label: "湖蓝", color: "#95bbc4" }, { label: "柔粉", color: "#d7a6ab" }];
function FlowerBreak() {
  const [color, setColor] = useState(PETAL_COLORS[0].color);
  const [petals, setPetals] = useState<Record<number, string>>({});
  const paint = (index: number) => setPetals((current) => ({ ...current, [index]: color }));
  function onKey(event: KeyboardEvent<SVGPathElement>, index: number) {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); paint(index); }
  }
  return (
    <div className="wb-flower-play">
      <p>挑一个喜欢的颜色，送给这朵小花。</p>
      <div className="wb-flower-colors" role="group" aria-label="选择花瓣颜色">{PETAL_COLORS.map((item) => <button type="button" key={item.color} aria-label={item.label} aria-pressed={color === item.color} onClick={() => setColor(item.color)}><span style={{ background: item.color }} /></button>)}</div>
      <svg className="wb-color-flower" viewBox="0 0 300 280" role="group" aria-label="可以用鼠标或键盘上色的小花">
        <path d="M150 173v88m0-29q-53 0-57-37 43-2 57 37m0 15q52-1 55-34-41-2-55 34" fill="#a2b69a" stroke="#799278" strokeWidth="2" />
        {Array.from({ length: 8 }, (_, index) => <path key={index} d="M150 131C104 98 115 29 150 38C185 29 196 98 150 131Z" transform={`rotate(${index * 45} 150 131)`} fill={petals[index] ?? "var(--wb-flower-paper)"} stroke="var(--wb-flower-line)" strokeWidth="2" role="button" tabIndex={0} aria-label={`给第 ${index + 1} 片花瓣上色`} onClick={() => paint(index)} onKeyDown={(event) => onKey(event, index)} />)}
        <circle cx="150" cy="131" r="24" fill="#edcd8e" /><path d="M140 131q10 12 20 0" fill="none" stroke="#997c48" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="wb-play-footer"><span>每一种配色，都可以。</span><button type="button" className="wb-text-link" onClick={() => setPetals({})}><RotateCcw size={15} aria-hidden="true" /> 换一朵</button></div>
    </div>
  );
}

function SmallNote() {
  const [index, setIndex] = useState(0);
  const note = SMALL_NOTES[index];
  return (
    <div className="wb-small-note">
      <span className="wb-soft-label">给现在的你</span>
      <div className="wb-note-content" aria-live="polite" aria-atomic="true"><h3>{note.text}</h3><p>{note.action}</p></div>
      <span className="wb-note-signature">—— 休息站留给你的一点温柔</span>
      <button type="button" className="wb-text-link" onClick={() => setIndex((current) => (current + 1 + Math.floor(Math.random() * (SMALL_NOTES.length - 1))) % SMALL_NOTES.length)}>再看一张 <ArrowRight size={16} aria-hidden="true" /></button>
    </div>
  );
}

function BodyBreak() {
  const [selected, setSelected] = useState(0);
  const item = BODY_BREAKS[selected];
  return (
    <div className="wb-body-break">
      <div className="wb-body-choices" role="group" aria-label="选择身体放松方式">{BODY_BREAKS.map((entry, index) => <button type="button" key={entry.id} aria-pressed={index === selected} onClick={() => setSelected(index)}>{entry.label}<small>{entry.duration}</small></button>)}</div>
      <div className="wb-body-content" aria-live="polite" aria-atomic="true"><h3>{item.title}</h3><ul>{item.steps.map((step) => <li key={step}>{step}</li>)}</ul><p>{item.note}</p></div>
    </div>
  );
}

function GroundingBreak() {
  const [step, setStep] = useState(0);
  const item = GROUNDING_STEPS[step];
  return (
    <div className="wb-grounding">
      <div className="wb-grounding-content" aria-live="polite" aria-atomic="true"><span>{item ? item.count : <Leaf size={32} aria-hidden="true" />}</span><h3>{item ? item.title : "此刻，先让自己安稳地待着。"}</h3><p>{item ? item.detail : "想多坐一会儿，或者离开屏幕走走，都可以。"}</p></div>
      <div className="wb-grounding-actions"><button type="button" className="wb-text-link" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft size={15} aria-hidden="true" /> 上一步</button><span>不方便的感受，可以跳过。</span><button type="button" className="wb-text-link" onClick={() => setStep((value) => value < GROUNDING_STEPS.length ? value + 1 : 0)}>{item ? "慢慢继续" : "再感受一次"} <ArrowRight size={15} aria-hidden="true" /></button></div>
    </div>
  );
}

export function RelaxationRoom() {
  const [play, setPlay] = useState("bubbles");
  const [bodyTool, setBodyTool] = useState("body");
  return (
    <>
      <RestSpace />
      <ThoughtRelease />
      <section id="play" className="wb-gentle-corner" aria-labelledby="gentle-corner-title">
        <div className="wb-corner-intro"><span className="wb-soft-label"><Flower2 size={17} aria-hidden="true" /> 发会儿呆，也玩一会儿</span><h2 id="gentle-corner-title">不动脑的小角落。</h2><p>没有输赢，也不用完成。<br />挑一个顺手的小东西，随便待一会儿。</p><SmallNote /></div>
        <div className="wb-play-card"><div className="wb-play-choices" role="group" aria-label="选一个小消遣"><button type="button" aria-pressed={play === "bubbles"} onClick={() => setPlay("bubbles")}><Hand size={16} aria-hidden="true" /> 捏捏泡泡</button><button type="button" aria-pressed={play === "flower"} onClick={() => setPlay("flower")}><Flower2 size={16} aria-hidden="true" /> 给花上色</button></div>{play === "bubbles" ? <BubbleBreak /> : <FlowerBreak />}</div>
      </section>
      <details className="wb-body-details"><summary>想让身体也松一点？<span>几个轻轻的小动作</span></summary><div className="wb-body-details-content"><div className="wb-play-choices" role="group" aria-label="放松身体或留意身边"><button type="button" aria-pressed={bodyTool === "body"} onClick={() => setBodyTool("body")}>松松身体</button><button type="button" aria-pressed={bodyTool === "grounding"} onClick={() => setBodyTool("grounding")}>留意身边</button></div>{bodyTool === "body" ? <BodyBreak /> : <GroundingBreak />}</div></details>
    </>
  );
}
