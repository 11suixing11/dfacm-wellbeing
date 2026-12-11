"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CirclePause, CloudRain, House, Leaf, Maximize2, Play, RotateCcw, Waves, Wind, X } from "lucide-react";
import { BREAK_MINUTES, formatRestTime } from "../../lib/relaxation";
import { AmbientSound } from "./ambient-sound";
import { RestScene, REST_SCENES, type RestSceneKind } from "./rest-scene";
import { useAmbientMixer, type AmbientMixer } from "./use-ambient-mixer";
import { useRestTimer } from "./use-rest-timer";

type RestTimer = ReturnType<typeof useRestTimer>;

function SceneChoices({ sceneId, onSelect }: { sceneId: RestSceneKind; onSelect: (scene: RestSceneKind) => void }) {
  return <div className="wb-scene-choices" role="group" aria-label="选一个想待的地方">{REST_SCENES.map((item, index) => {
    const Icon = [Wind, CloudRain, Waves, House][index];
    return <button type="button" key={item.id} aria-pressed={sceneId === item.id} onClick={() => onSelect(item.id)}><Icon size={16} aria-hidden="true" />{item.label}</button>;
  })}</div>;
}

function RestCountdown({ timer, minutes, onToggle }: { timer: RestTimer; minutes: number; onToggle: () => void }) {
  const complete = timer.status === "complete";
  const message = complete ? "这一小段休息结束了。想多待一会儿，也可以。"
    : timer.status === "background" ? "小憩已暂停。回来后，想继续再继续。"
    : timer.status === "other" ? "小憩已暂停，先享受另一个休息练习。"
    : timer.status === "paused" || timer.status === "stopped" ? "停在这里也很好，不用赶着继续。"
    : timer.running ? "把目光移开，轻轻闭眼，或者看看远处。" : "给眼睛放个小假。这几分钟，只留给你自己。";
  return <div className="wb-rest-countdown">
    <span className="wb-rest-time" role="timer" aria-label={`小憩剩余 ${formatRestTime(timer.elapsed, minutes * 60_000)}`} aria-live="off">{formatRestTime(timer.elapsed, minutes * 60_000)}</span>
    <p className="wb-rest-message" role="status">{message}</p>
    <div className="wb-rest-controls"><button type="button" className="wb-button wb-button-primary" onClick={onToggle}>{timer.running ? <CirclePause size={17} aria-hidden="true" /> : complete ? <Check size={17} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{timer.running ? "暂停小憩" : complete ? "再歇一会儿" : timer.elapsed ? "继续小憩" : "开始休息"}</button><button type="button" className="wb-icon-button" aria-label="结束并重置小憩" onClick={timer.reset}><RotateCcw size={17} aria-hidden="true" /></button></div>
    <small>不用盯着倒计时，随时可以结束。切到其他页面会暂停。</small>
  </div>;
}

function DurationChoices({ minutes, onSelect }: { minutes: number; onSelect: (minutes: number) => void }) {
  return <div className="wb-duration-choices" role="group" aria-label="选择小憩时长，切换会重新计时">{BREAK_MINUTES.map((value) => <button type="button" key={value} aria-pressed={value === minutes} onClick={() => onSelect(value)}>{value} 分钟</button>)}</div>;
}

function ImmersiveRest({ sceneId, onSelect, audio, timer, minutes, onMinutes, onClose, onTimerToggle }: {
  sceneId: RestSceneKind; onSelect: (scene: RestSceneKind) => void; audio: AmbientMixer;
  timer: RestTimer; minutes: number; onMinutes: (minutes: number) => void; onClose: () => void;
  onTimerToggle: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scene = REST_SCENES.find((item) => item.id === sceneId)!;
  useEffect(() => {
    const dialog = ref.current!;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { dialog.close(); document.body.style.overflow = overflow; };
  }, []);
  return <dialog ref={ref} className="wb-immersive" aria-labelledby="immersive-title" aria-describedby="immersive-description" onClose={onClose}>
    <header className="wb-immersive-header"><div><span className="wb-soft-label">A LITTLE REST</span><h2 id="immersive-title">此刻，只在这里。</h2></div><button type="button" className="wb-immersive-exit" onClick={onClose}><X size={18} aria-hidden="true" /> 回到休息站</button></header>
    <div className="wb-immersive-landscape"><RestScene kind={sceneId} /></div>
    <p id="immersive-description" className="wb-immersive-caption">{scene.caption}</p>
    <SceneChoices sceneId={sceneId} onSelect={onSelect} />
    <div className="wb-immersive-tools"><AmbientSound audio={audio} compact /><div className="wb-immersive-timer"><DurationChoices minutes={minutes} onSelect={onMinutes} /><RestCountdown minutes={minutes} timer={timer} onToggle={onTimerToggle} /></div></div>
    <small className="wb-immersive-hint">可以只是看着风景。按 Esc 或“回到休息站”离开。</small>
  </dialog>;
}

export function RestSpace() {
  const [sceneId, setSceneId] = useState<RestSceneKind>("hills");
  const [minutes, setMinutes] = useState<number>(3);
  const [immersive, setImmersive] = useState(false);
  const audio = useAmbientMixer();
  const { stop } = audio;
  const endSound = useCallback(() => stop("off", true, 5), [stop]);
  const timer = useRestTimer(minutes * 60_000, endSound);
  const scene = REST_SCENES.find((item) => item.id === sceneId)!;
  const close = useCallback(() => setImmersive(false), []);
  const toggleTimer = useCallback(() => {
    if (timer.running) timer.pause();
    else timer.start();
  }, [timer]);
  function selectScene(value: RestSceneKind) {
    if (value === sceneId) return;
    setSceneId(value);
    audio.selectScene(value);
  }
  function selectMinutes(value: number) {
    if (value === minutes) return;
    timer.reset();
    setMinutes(value);
  }
  return <>
    <section id="relax" className="wb-lounge" aria-label="安静歇脚的地方">
      <div className="wb-window-card"><SceneChoices sceneId={sceneId} onSelect={selectScene} /><div className="wb-scene-view"><RestScene kind={sceneId} /><button type="button" className="wb-immerse-button" onClick={() => setImmersive(true)}><Maximize2 size={16} aria-hidden="true" /> 沉浸休息</button></div><p className="wb-scene-caption" aria-live="polite">{scene.caption}</p><AmbientSound audio={audio} /></div>
      <aside className="wb-quiet-rest" aria-labelledby="quiet-rest-title"><span className="wb-soft-label"><Leaf size={16} aria-hidden="true" /> 留一点空白</span><h3 id="quiet-rest-title">什么都不做，也可以。</h3><p>把题目暂时放远一点，找个舒服的姿势。</p><DurationChoices minutes={minutes} onSelect={selectMinutes} /><RestCountdown minutes={minutes} timer={timer} onToggle={toggleTimer} /></aside>
    </section>
    {immersive && <ImmersiveRest sceneId={sceneId} onSelect={selectScene} audio={audio} timer={timer} minutes={minutes} onMinutes={selectMinutes} onClose={close} onTimerToggle={toggleTimer} />}
  </>;
}
