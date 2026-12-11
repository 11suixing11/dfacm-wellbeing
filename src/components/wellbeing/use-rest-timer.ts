"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

const REST_STARTED = "dfacm:wellbeing:rest-started";
type TimerStatus = "idle" | "running" | "paused" | "background" | "other" | "complete" | "stopped";

// Only running exercises schedule work. A new exercise pauses the previous one.
export function useRestTimer(durationMs: number, onComplete?: () => void) {
  const id = useId();
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const elapsedRef = useRef(0);
  const clockRef = useRef({ started: 0, initial: 0 });
  const running = status === "running";
  const completeRef = useRef(onComplete);
  useEffect(() => { completeRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    if (!running) return;
    const initial = elapsedRef.current;
    const started = performance.now();
    clockRef.current = { initial, started };
    const update = () => {
      const next = Math.min(durationMs, initial + performance.now() - started);
      const justCompleted = elapsedRef.current < durationMs && next >= durationMs;
      elapsedRef.current = next;
      setElapsed(next);
      if (next >= durationMs) {
        setStatus("complete");
        if (justCompleted) completeRef.current?.();
      }
      return next;
    };
    const pauseInBackground = () => {
      if (update() < durationMs) setStatus("background");
    };
    const onVisibility = () => { if (document.hidden) pauseInBackground(); };
    const onOtherRest = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id && update() < durationMs) setStatus("other");
    };
    // Text and progress only need one update per second, with no animation loop.
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pauseInBackground);
    window.addEventListener(REST_STARTED, onOtherRest);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pauseInBackground);
      window.removeEventListener(REST_STARTED, onOtherRest);
    };
  }, [durationMs, id, running]);

  const start = useCallback(() => {
    if (document.hidden) { setStatus("background"); return; }
    if (elapsedRef.current >= durationMs) { elapsedRef.current = 0; setElapsed(0); }
    window.dispatchEvent(new CustomEvent(REST_STARTED, { detail: id }));
    setStatus("running");
  }, [durationMs, id]);

  const pause = useCallback(() => {
    if (!running) return;
    const next = Math.min(durationMs, clockRef.current.initial + performance.now() - clockRef.current.started);
    const justCompleted = elapsedRef.current < durationMs && next >= durationMs;
    elapsedRef.current = next;
    setElapsed(next);
    setStatus(next >= durationMs ? "complete" : "paused");
    if (justCompleted) completeRef.current?.();
  }, [durationMs, running]);

  const reset = useCallback(() => {
    elapsedRef.current = 0;
    setElapsed(0);
    setStatus("stopped");
  }, []);

  return useMemo(() => ({ elapsed, status, running, start, pause, reset }), [elapsed, status, running, start, pause, reset]);
}
