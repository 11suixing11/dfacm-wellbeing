import Link from "next/link";

export default function NotFound() {
  return <main id="main-content" className="wb-shell" tabIndex={-1}><div className="wb-main wb-welcome"><h1>这个页面已经不在休息站里了。</h1><p>可以看看风景，或者选择一份问卷。</p><Link className="wb-text-link" href="/wellbeing/">回到选手休息站</Link></div></main>;
}
