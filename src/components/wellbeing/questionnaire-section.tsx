"use client";

import { Component, lazy, Suspense, useState, useSyncExternalStore, type ReactNode } from "react";

const QuestionnaireRoom = lazy(() => import("./questionnaire-room"));

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => { window.removeEventListener("popstate", onChange); window.removeEventListener("hashchange", onChange); };
}

function initialQuestionnaire() {
  return new URLSearchParams(window.location.search).get("questionnaire") || (window.location.hash === "#questionnaires" ? "catalog" : "");
}

class QuestionnaireBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p role="alert">问卷暂时没有加载成功，请刷新页面重试。休息站的其他功能仍可使用。</p> : this.props.children;
  }
}

export function QuestionnaireSection() {
  const initialId = useSyncExternalStore(subscribe, initialQuestionnaire, () => "");
  const [expanded, setExpanded] = useState(false);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const open = expanded || Boolean(initialId && initialId !== dismissedId);
  return <details id="questionnaires" className="wb-optional-tools wb-questionnaires" open={open} onToggle={(event) => { const visible = event.currentTarget.open; setExpanded(visible); if (!visible) setDismissedId(initialId); }}>
    <summary>想多了解自己一点？<span>人格、情绪、关系与日常生活问卷 · 自愿选择</span></summary>
    {open && <div className="wb-optional-content"><QuestionnaireBoundary><Suspense fallback={<p role="status">正在打开问卷列表…</p>}><QuestionnaireRoom initialId={initialId === "catalog" ? "" : initialId} /></Suspense></QuestionnaireBoundary></div>}
  </details>;
}
