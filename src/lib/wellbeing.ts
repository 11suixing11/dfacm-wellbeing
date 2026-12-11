export const WELLBEING_STORAGE_KEY = "dfacm:wellbeing:reflections:v1";
export const MAX_REFLECTIONS = 50;
export const MAX_REFLECTION_LENGTH = 800;
export const RESET_DURATION_MS = 60_000;

export const SCENARIOS = [
  {
    id: "stuck", code: "01", label: "卡在一道题", short: "想了很久，还是没思路",
    title: "先把「我不行」换成一个具体的问题。",
    reminder: "卡住描述的是这道题和你此刻的距离，不是你的上限。",
    steps: [
      { title: "离开编辑器一小会儿", detail: "松开鼠标，喝口水，把注意力从屏幕移到身边。现在不需要逼自己想出答案。" },
      { title: "把卡点写成一句话", detail: "是没读懂条件、想不出状态，还是无法证明？只选当前最不确定的一个环节。" },
      { title: "缩小接下来要做的事", detail: "先手算一个小样例，或画出 n = 3 的情况。练习时也可以只看题解的第一条提示。" },
    ],
    next: "手算一个最小样例，写下我确定的条件。",
  },
  {
    id: "wa", code: "02", label: "连续 WA 了", short: "越改越急，想再交一次",
    title: "先暂停提交，让每次修改有一个理由。",
    reminder: "WA 是代码在某些输入下的反馈，不是对你的评价。",
    steps: [
      { title: "把手从提交键上移开", detail: "先保存当前版本，暂时不再做没有依据的小改动。给自己一分钟恢复节奏。" },
      { title: "区分情绪和错误", detail: "可以承认「我现在很烦」。然后只检查一种可能：边界、溢出、初始化，或者题意遗漏。" },
      { title: "用证据决定下一次修改", detail: "找一个能使当前代码出错的输入，或用暴力对拍。比赛中也可以先换题，请队友复核。" },
    ],
    next: "找出一个反例，再决定下一次修改。",
  },
  {
    id: "before", code: "03", label: "快比赛了", short: "怕发挥失常，静不下来",
    title: "把注意力放回你能决定的开场动作。",
    reminder: "你可以带着一点紧张开始，不必等到完全不紧张。",
    steps: [
      { title: "检查身体的需要", detail: "确认水、座位、设备和洗手间。接近开赛时，不再用一道陌生难题检验自己。" },
      { title: "约定一个开场流程", detail: "先读题、标记把握程度，再选择起手题。组队赛提前约定读题分工和卡题求助方式。" },
      { title: "准备一句失误后的提醒", detail: "例如「先确认发生了什么，再做下一步」。发生一次失误后，依然可以重新安排剩余时间。" },
    ],
    next: "写下开场读题顺序，与队友确认分工。",
  },
  {
    id: "after", code: "04", label: "比赛没打好", short: "遗憾、掉分，忍不住自责",
    title: "先照顾现在的自己，复盘可以晚一点。",
    reminder: "这场比赛值得分析，你也值得在分析之前休息。",
    steps: [
      { title: "给比赛一个结束动作", detail: "离开榜单和讨论区，吃点东西、走一走，或找信任的人聊聊。今天可以先不补题。" },
      { title: "把事实和评价分开", detail: "「某题耗时 70 分钟」是可分析的事实；「我永远打不好」是此刻的想法，不是结论。" },
      { title: "只选一个下次想试的改变", detail: "等情绪缓下来，选择一道题或一个协作环节复盘。保留做得好的部分，不把惩罚式加练当作补偿。" },
    ],
    next: "休息后，只复盘一个最想改进的环节。",
  },
  {
    id: "comparison", code: "05", label: "总在和别人比", short: "看见榜单，就觉得落后",
    title: "暂时关掉榜单，找回你自己的参照。",
    reminder: "别人的进度可以提供信息，却无法完整描述你的处境。",
    steps: [
      { title: "减少一次刺激", detail: "关掉排名、群聊或刷屏的动态。给自己一段不接收成绩信息的时间。" },
      { title: "回看具体的变化", detail: "与过去的自己比较：有没有读懂以前看不懂的解法，或者更快定位一种错误？写一个具体例子。" },
      { title: "重新选一个合适的目标", detail: "按当前基础和可用时间选任务。可以和队友交流需要的帮助，而不是只讨论谁更强。" },
    ],
    next: "记下一件最近学会的小事，选一个适合自己的练习。",
  },
  {
    id: "tired", code: "06", label: "有点练不动了", short: "很累，打开题目也不想看",
    title: "恢复也是训练安排的一部分。",
    reminder: "今天的精力有限，可以调整任务，也可以结束训练。",
    steps: [
      { title: "先确认是不是需要休息", detail: "留意睡眠、吃饭和身体疲劳。累的时候，先满足这些需要，不用拿刷题量证明投入。" },
      { title: "给今天的任务减量", detail: "可以改成整理一道旧题、读一段笔记，或者休息。不要为了维持连续记录强迫自己继续。" },
      { title: "约定一个温和的重启点", detail: "等恢复后，从熟悉的小任务开始。如果这种状态持续影响生活，可以联系学校心理中心或专业人员。" },
    ],
    next: "结束今天的加练，安排一段真正离开屏幕的休息。",
  },
] as const;

export type ScenarioId = typeof SCENARIOS[number]["id"];
export type Reflection = {
  id: string; createdAt: number; scenario: ScenarioId;
  fact: string; thought: string; next: string;
};
export type ReflectionStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function parseReflections(raw: string | null): Reflection[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("version" in parsed) || parsed.version !== 1
      || !("entries" in parsed) || !Array.isArray(parsed.entries)) return [];
    const entries: Reflection[] = [];
    const ids = new Set<string>();
    for (const value of parsed.entries) {
      if (!value || typeof value !== "object") continue;
      const item = value as Record<string, unknown>;
      if (typeof item.id !== "string" || !item.id || item.id.length > 80 || ids.has(item.id)
        || typeof item.createdAt !== "number" || !Number.isFinite(item.createdAt) || item.createdAt <= 0 || item.createdAt > 8.64e15
        || !SCENARIOS.some((scenario) => scenario.id === item.scenario)
        || ![item.fact, item.thought, item.next].every((text) => typeof text === "string" && text.length <= MAX_REFLECTION_LENGTH)) continue;
      ids.add(item.id);
      entries.push({ id: item.id, createdAt: item.createdAt, scenario: item.scenario as ScenarioId,
        fact: item.fact as string, thought: item.thought as string, next: item.next as string });
    }
    return entries.sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_REFLECTIONS);
  } catch { return []; }
}

function readWritableReflections(storage: ReflectionStorage): Reflection[] {
  const raw = storage.getItem(WELLBEING_STORAGE_KEY);
  if (raw === null) return [];
  const entries = parseReflections(raw);
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1 || !Array.isArray(parsed.entries) || parsed.entries.length !== entries.length) throw new Error("CORRUPT_REFLECTIONS");
  } catch { throw new Error("CORRUPT_REFLECTIONS"); }
  return entries;
}

export function saveReflection(storage: ReflectionStorage, entry: Reflection): void {
  const entries = readWritableReflections(storage);
  // Do not silently discard someone's old notes when the limit is reached.
  if (entries.length >= MAX_REFLECTIONS) throw new Error("REFLECTION_LIMIT");
  const validated = parseReflections(JSON.stringify({ version: 1, entries: [entry] }));
  if (!validated.length || !entry.fact.trim() || !entry.next.trim() || entries.some((item) => item.id === entry.id)) throw new Error("INVALID_REFLECTION");
  storage.setItem(WELLBEING_STORAGE_KEY, JSON.stringify({ version: 1, entries: [validated[0], ...entries] }));
}

export function deleteReflection(storage: ReflectionStorage, id: string): void {
  const entries = readWritableReflections(storage).filter((entry) => entry.id !== id);
  if (entries.length) storage.setItem(WELLBEING_STORAGE_KEY, JSON.stringify({ version: 1, entries }));
  else storage.removeItem(WELLBEING_STORAGE_KEY);
}

export function breathingFrame(elapsedMs: number) {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, Math.min(RESET_DURATION_MS, elapsedMs)) : 0;
  const cycle = elapsed % 10_000;
  const complete = elapsed >= RESET_DURATION_MS;
  return {
    complete,
    phase: complete ? "finished" as const : cycle < 4_000 ? "inhale" as const : "exhale" as const,
    remaining: Math.ceil((RESET_DURATION_MS - elapsed) / 1_000),
    phaseRemaining: complete ? 0 : Math.ceil(((cycle < 4_000 ? 4_000 : 10_000) - cycle) / 1_000),
    progress: elapsed / RESET_DURATION_MS,
  };
}
