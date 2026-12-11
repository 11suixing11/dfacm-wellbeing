"use client";

import { Bookmark, SlidersHorizontal, Timer, Volume2, VolumeX } from "lucide-react";
import { SOUND_FADE_MINUTES, SOUND_LAYERS } from "../../lib/soundscape";
import type { AmbientMixer } from "./use-ambient-mixer";

export function AmbientSound({ audio, compact = false }: { audio: AmbientMixer; compact?: boolean }) {
  return (
    <div className={`wb-ambient${compact ? " wb-ambient--compact" : ""}`}>
      <div className="wb-ambient-main">
        <button type="button" className="wb-sound-button" aria-pressed={audio.active} onClick={audio.toggle}>{audio.active ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}{audio.active ? "关掉声音" : "听听这里的声音"}</button>
        <label className="wb-volume"><Volume2 size={15} aria-hidden="true" /><span className="wb-visually-hidden">环境声音量</span><input type="range" min="0" max="60" step="1" value={audio.volume} aria-label="环境声音量" onChange={(event) => audio.changeVolume(Number(event.target.value))} /></label>
        <label className="wb-fade-timer"><Timer size={15} aria-hidden="true" /><span>声音定时</span><select aria-label="环境声自动淡出时间" value={audio.fadeMinutes} onChange={(event) => audio.changeFadeMinutes(Number(event.target.value))}>{SOUND_FADE_MINUTES.map((minutes) => <option value={minutes} key={minutes}>{minutes === 0 ? "不定时" : `${minutes} 分钟`}</option>)}</select></label>
      </div>
      <details className="wb-mixer-details">
        <summary><SlidersHorizontal size={15} aria-hidden="true" /> 调一调声音</summary>
        <div className="wb-mixer-panel">
          <p>让喜欢的声音多一点，其余轻一点。</p>
          <div className="wb-mixer-layers">{SOUND_LAYERS.map((item) => <label className="wb-mixer-layer" key={item.id}><span>{item.label}<small>{item.detail}</small></span><input type="range" min="0" max="60" step="1" value={audio.mix[item.id]} aria-label={`${item.label}音量`} onChange={(event) => audio.changeMix({ ...audio.mix, [item.id]: Number(event.target.value) })} /><output>{audio.mix[item.id]}</output></label>)}</div>
          <div className="wb-mixer-actions"><button type="button" className="wb-text-link" onClick={audio.saveMix}><Bookmark size={15} aria-hidden="true" /> 记住声音与总音量</button><button type="button" className="wb-text-link" onClick={audio.loadMix}>取回我的声音</button></div>
        </div>
      </details>
      <span className="wb-sound-status" role="status">{audio.feedback || (audio.status === "error" ? "这次没能播放，安静地看看风景也很好。" : audio.status === "background" ? "声音已停下，想听时再打开就好。" : audio.active ? audio.fadeMinutes ? `声音会在 ${audio.fadeMinutes} 分钟后轻柔淡出。离开页面也会自动停下。` : "轻一点的音量，就很好。离开页面会自动停下。" : audio.fadeMinutes ? `想听时再打开，声音会在 ${audio.fadeMinutes} 分钟后轻柔淡出。` : "想听再打开，先把音量放轻一点。")}</span>
    </div>
  );
}
