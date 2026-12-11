import type { Metadata } from "next";
import { WellbeingStation } from "@/components/wellbeing/wellbeing-station";
import { ThemeControl } from "@/components/wellbeing/theme-control";

export const metadata: Metadata = {
  title: { absolute: "选手休息站 | d&f算法网" },
  description: "做题累了，来这里歇一会儿。看看远山、听听雨声、捏捏泡泡，给小花涂上喜欢的颜色；需要时也可以聊聊做题的感受。",
  // A local module preview; configure its canonical URL at integration time.
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function HomePage() {
  return <WellbeingStation themeControl={<ThemeControl />} />;
}
