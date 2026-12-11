"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Moon, Sun, Monitor } from "lucide-react";

const THEME_KEY = "dfacm:wellbeing:theme:v1";
const THEME_EVENT = "dfacm:wellbeing:theme-changed";

function readTheme() {
  try {
    const current = window.localStorage.getItem(THEME_KEY);
    if (["system", "light", "dark"].includes(current ?? "")) return current;
    const legacy = JSON.parse(window.localStorage.getItem("know-yourself:v3") ?? "null");
    if (legacy?.version === 3 && ["system", "light", "dark"].includes(legacy.preferences?.theme)) return legacy.preferences.theme as string;
  } catch {}
  return "system";
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_EVENT, onChange);
  return () => { window.removeEventListener("storage", onChange); window.removeEventListener(THEME_EVENT, onChange); };
}

export function ThemeControl() {
  const savedTheme = useSyncExternalStore(subscribe, readTheme, () => "system");
  const [temporaryTheme, setTemporaryTheme] = useState<string | null>(null);
  const theme = temporaryTheme ?? savedTheme;
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { const dark = theme === "dark" || theme === "system" && media.matches; document.documentElement.classList.toggle("dark", dark); document.documentElement.style.colorScheme = dark ? "dark" : "light"; };
    apply(); media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
  const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const label = next === "system" ? "切换为跟随系统" : next === "dark" ? "切换为深色主题" : "切换为浅色主题";
  return <button type="button" className="wb-theme-control" aria-label={label} onClick={() => { try { window.localStorage.setItem(THEME_KEY, next); setTemporaryTheme(null); window.dispatchEvent(new Event(THEME_EVENT)); } catch { setTemporaryTheme(next); } }}><Icon size={17} aria-hidden="true" /></button>;
}
