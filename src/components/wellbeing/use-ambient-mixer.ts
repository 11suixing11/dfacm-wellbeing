"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createAmbientMixer, parseSavedSoundSettings, SOUND_FADE_MINUTES, SOUND_MIX_STORAGE_KEY, SOUND_PRESETS, type AmbientPlayer, type SoundFadeMinutes, type SoundMix } from "../../lib/soundscape";
import type { RestSceneKind } from "./rest-scene";

export function useAmbientMixer() {
  const [mix, setMix] = useState<SoundMix>(SOUND_PRESETS.hills);
  const [volume, setVolume] = useState(20);
  const [fadeMinutes, setFadeMinutes] = useState<SoundFadeMinutes>(0);
  const [status, setStatus] = useState<"off" | "starting" | "playing" | "background" | "error">("off");
  const [feedback, setFeedback] = useState("");
  const playerRef = useRef<AmbientPlayer | null>(null);
  const fadingRef = useRef<AmbientPlayer | null>(null);
  const soundFadeTimerRef = useRef<number | null>(null);
  const clearSoundFadeTimer = useCallback(() => {
    if (soundFadeTimerRef.current !== null) {
      window.clearTimeout(soundFadeTimerRef.current);
      soundFadeTimerRef.current = null;
    }
  }, []);
  const stop = useCallback((reason: "off" | "background" = "off", fade = false, fadeSeconds = 0.3) => {
    clearSoundFadeTimer();
    fadingRef.current?.stop();
    fadingRef.current = null;
    const player = playerRef.current;
    playerRef.current = null;
    if (fade && player) fadingRef.current = player;
    const onStopped = () => {
      if (fadingRef.current === player) fadingRef.current = null;
    };
    if (player && fade) player.fadeOut(fadeSeconds, onStopped);
    else player?.stop(false, onStopped);
    setStatus(reason);
    if (reason === "background") setFeedback("");
    else if (player && fade) setFeedback("声音已轻轻收好。");
  }, [clearSoundFadeTimer]);

  useEffect(() => {
    const onHidden = () => { if (document.hidden) stop("background"); };
    const onLeave = () => stop("background");
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onLeave);
      clearSoundFadeTimer();
      playerRef.current?.stop();
      fadingRef.current?.stop();
      playerRef.current = null;
      fadingRef.current = null;
    };
  }, [clearSoundFadeTimer, stop]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || status !== "playing" || fadeMinutes === 0) return;
    const timer = window.setTimeout(() => {
      if (playerRef.current !== player) return;
      playerRef.current = null;
      soundFadeTimerRef.current = null;
      fadingRef.current = player;
      setStatus("off");
      setFeedback(`已到 ${fadeMinutes} 分钟，声音正在柔和淡出。`);
      player.fadeOut(6, () => {
        if (fadingRef.current === player) fadingRef.current = null;
        setFeedback("声音已轻柔淡出。想继续时，再打开就好。");
      });
    }, fadeMinutes * 60_000);
    soundFadeTimerRef.current = timer;
    return () => {
      window.clearTimeout(timer);
      if (soundFadeTimerRef.current === timer) soundFadeTimerRef.current = null;
    };
  }, [fadeMinutes, status]);

  async function toggle() {
    if (playerRef.current) { stop("off", true); return; }
    if (document.hidden) return;
    if (!Object.values(mix).some((value) => value > 0)) {
      setFeedback("先给一种声音留一点音量，再慢慢听。");
      return;
    }
    fadingRef.current?.stop();
    fadingRef.current = null;
    try {
      const player = createAmbientMixer(mix, volume / 100);
      playerRef.current = player;
      setStatus("starting");
      setFeedback("");
      try {
        await player.ready;
        if (playerRef.current === player) setStatus("playing");
      } catch {
        if (playerRef.current === player) { stop(); setStatus("error"); }
      }
    } catch { setStatus("error"); }
  }

  function changeMix(value: SoundMix) {
    setMix(value);
    setFeedback("");
    playerRef.current?.setMix(value);
  }
  function changeVolume(value: number) {
    setVolume(value);
    playerRef.current?.setVolume(value / 100);
  }
  function changeFadeMinutes(value: number) {
    if (!SOUND_FADE_MINUTES.some((minutes) => minutes === value)) return;
    setFadeMinutes(value as SoundFadeMinutes);
    setFeedback("");
  }
  function selectScene(scene: RestSceneKind) {
    const wasPlaying = playerRef.current !== null;
    stop("off", true);
    changeMix(SOUND_PRESETS[scene]);
    if (wasPlaying) setFeedback("地方换好了，刚才的声音也轻轻收好了。");
  }
  function saveMix() {
    try {
      window.localStorage.setItem(SOUND_MIX_STORAGE_KEY, JSON.stringify({ version: 2, mix, volume }));
      setFeedback("已把声音组合和总音量记在当前浏览器，下次可以直接取回。");
    } catch { setFeedback("这次没能记住，当前的声音仍然可以继续听。"); }
  }
  function loadMix() {
    try {
      const saved = parseSavedSoundSettings(window.localStorage.getItem(SOUND_MIX_STORAGE_KEY));
      if (!saved) { setFeedback("这里还没有保存的声音。调好后，可以先记住这一组。"); return; }
      changeMix(saved.mix);
      changeVolume(saved.volume);
      setFeedback("已取回声音组合和总音量。想听时，再打开声音。");
    } catch { setFeedback("暂时读不到本机组合，仍然可以手动调节。"); }
  }

  return { mix, volume, fadeMinutes, status, feedback, active: status === "playing" || status === "starting", toggle, stop, changeMix, changeVolume, changeFadeMinutes, selectScene, saveMix, loadMix };
}

export type AmbientMixer = ReturnType<typeof useAmbientMixer>;
