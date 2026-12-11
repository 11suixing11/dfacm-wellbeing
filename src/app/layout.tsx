import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./styles/wellbeing.css";

export const metadata: Metadata = {
  title: "选手休息站 | d&f算法网",
  description: "看看风景、听听环境声，或用一份问卷多了解自己一点。",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f6f6f0" }, { media: "(prefers-color-scheme: dark)", color: "#1b2621" }], colorScheme: "light dark" };

const themeScript = `(function(){try{var theme=localStorage.getItem('dfacm:wellbeing:theme:v1');if(!theme){var legacy=JSON.parse(localStorage.getItem('know-yourself:v3')||'null');theme=legacy&&legacy.version===3&&legacy.preferences&&legacy.preferences.theme}var dark=theme==='dark'||((!theme||theme==='system')&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.classList.toggle('dark',dark);document.documentElement.style.colorScheme=dark?'dark':'light'}catch(error){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><a className="skip-link" href="#main-content">跳到主要内容</a>{children}</body></html>;
}
