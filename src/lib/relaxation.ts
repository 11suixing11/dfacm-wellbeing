export const BREAK_MINUTES = [1, 3, 5] as const;

export const RELEASE_DURATION_MS = 60_000;
export const MAX_RELEASE_LENGTH = 160;
const RELEASE_MESSAGES = [
  "先坐稳，松开眉头和肩膀。",
  "自然呼吸，不必急着改变什么。",
  "把这件事留在这里，给自己一点距离。",
  "一次失误、一场比赛，只是生活的一小部分。",
  "现在不用解决它。感受脚下的支撑。",
  "这一刻，先好好照顾自己。",
] as const;

export function releaseFrame(elapsedMs: number) {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const progress = Math.min(1, elapsed / RELEASE_DURATION_MS);
  const complete = progress === 1;
  return {
    progress, complete,
    remaining: Math.max(0, Math.ceil((RELEASE_DURATION_MS - elapsed) / 1000)),
    message: complete ? "这一分钟，已经留给自己了。" : RELEASE_MESSAGES[Math.min(RELEASE_MESSAGES.length - 1, Math.floor(elapsed / 10_000))],
  };
}

export const BODY_BREAKS = [
  {
    id: "eyes", label: "眼睛歇会儿", duration: "约 20 秒",
    title: "视线走远一点，题目先放一边。",
    steps: ["看向窗外或房间远处，不用盯住某一个点。", "自然眨几次眼，让眉头和下巴都松下来。", "也可以轻轻闭眼，在舒服的位置待一会儿。"],
    note: "不用一直看着计时器，按自己的感觉停下来就好。",
  },
  {
    id: "shoulders", label: "放下肩膀", duration: "约 30 秒",
    title: "把一直提着的肩膀，轻轻放下来。",
    steps: ["双脚放稳，背部找一个舒服的支撑。", "轻轻抬起肩膀，再随呼气放下，做两三次。", "让手臂自然垂下，留意现在比刚才松了一点的地方。"],
    note: "动作小一点就好，不需要绕颈或用力拉伸；不舒服就停下。",
  },
  {
    id: "hands", label: "松开双手", duration: "约 30 秒",
    title: "键盘可以等一会儿，手指也想下班。",
    steps: ["松开鼠标，把双手轻放在腿上或桌边。", "缓缓张开手指，再自然收拢，重复几次。", "轻轻活动手腕，然后把手放回舒服的位置。"],
    note: "不掰手指，不追求幅度。已经酸痛时，让双手休息即可。",
  },
  {
    id: "walk", label: "喝水走走", duration: "约 1–3 分钟",
    title: "离开这一小块屏幕，换一点空气。",
    steps: ["按需要喝几口水，不着急。", "如果方便，站起来走到窗边、门口或走廊。", "回来的时候，再决定继续、换个任务，还是今天就到这里。"],
    note: "走动不方便时，也可以坐着换个舒服的姿势。",
  },
] as const;

export const GROUNDING_STEPS = [
  { count: "5", title: "找找身边五样看得见的东西。", detail: "窗框、杯子、桌角、树影……在心里叫出它们的名字。不用寻找特别的东西。" },
  { count: "4", title: "留意四处真实的接触。", detail: "脚底与地面、背部与椅子、衣袖与手臂、手心与桌面。只留意感觉，不用改变它。" },
  { count: "3", title: "听听附近三种声音。", detail: "风声、脚步、空调的低鸣，或者安静本身。不需要打开新的音源。" },
  { count: "2", title: "闻闻此刻的气息。", detail: "也许有茶、水果或空气的味道。没有明显气味，就再看看两样喜欢的颜色。" },
  { count: "1", title: "把注意力留给现在的自己。", detail: "自然呼吸一次，感受脚下的支撑。可以对自己说：这一刻，我先照顾自己。" },
] as const;

export const SMALL_NOTES = [
  { text: "题目可以挂起，你也可以。", action: "松开鼠标，给今天的自己倒一杯水。" },
  { text: "这一小会儿，不用产出任何东西。", action: "看看窗外，让思绪自己飘一会儿。" },
  { text: "休息不需要用一道 AC 来兑换。", action: "如果已经累了，就把下一题留到以后。" },
  { text: "你可以认真，也可以慢一点。", action: "先放松下巴和肩膀，再自然呼吸一次。" },
  { text: "今天的精力，有它自己的边界。", action: "把计划缩小一点，给吃饭和睡觉留出位置。" },
  { text: "有些思路，会在散步时慢慢回来。", action: "离开屏幕走一小圈，不用带着题目走。" },
  { text: "没发挥好的一天，也值得被好好对待。", action: "先吃一顿饭，复盘可以晚一些。" },
  { text: "不和任何人比的几分钟，也很好。", action: "暂时关上榜单，只看看身边的光。" },
  { text: "这次失误，不必成为今晚的全部。", action: "想想今天一件和比赛无关的小事。" },
  { text: "可以向队友求助，也可以约人吃饭。", action: "给信任的人发一句：有空一起走走吗？" },
  { text: "偶尔什么都不做，也是一种安排。", action: "找个舒服的姿势，安静坐一会儿。" },
  { text: "下一步可以很小，小到只是站起来。", action: "如果方便，活动一下双手，换个位置。" },
  { text: "训练之外，你还有很多种样子。", action: "想起一首喜欢的歌、一顿想吃的饭或一个想去的地方。" },
  { text: "不必把所有遗憾，都在今天处理完。", action: "把最想记住的一件事写下来，其余的明天再说。" },
  { text: "回来时，可以从熟悉的小事开始。", action: "现在先休息，不用提前安排下一道难题。" },
  { text: "休息结束，也不代表必须继续训练。", action: "问问自己：我现在更需要什么？" },
] as const;

export function formatRestTime(elapsedMs: number, durationMs: number): string {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const seconds = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}
