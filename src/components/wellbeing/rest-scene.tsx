import { useId } from "react";

export const REST_SCENES = [
  { id: "hills", label: "山间晚风", caption: "山风很轻，今天可以慢慢来。" },
  { id: "rain", label: "窗边听雨", caption: "雨在窗外下，你可以安心待在这里。" },
  { id: "sea", label: "海边日落", caption: "潮水来来回回，不催你做任何决定。" },
  { id: "cabin", label: "林间小屋", caption: "灯还亮着，今晚可以慢一点。" },
] as const;
export type RestSceneKind = typeof REST_SCENES[number]["id"];

// Static vector scenery: no image download, canvas, animation loop or video.
export function RestScene({ kind }: { kind: RestSceneKind }) {
  const id = useId().replace(/:/g, "");
  const skyId = `rest-sky-${id}`;
  const scene = REST_SCENES.find((item) => item.id === kind) ?? REST_SCENES[0];
  return (
    <svg className={`wb-rest-scene wb-rest-scene--${kind}`} viewBox="0 0 900 390" role="img" aria-label={kind === "hills" ? "柔和夕阳下的远山、湖水和长椅，一只小猫在草地上安睡" : kind === "rain" ? "雨天的窗边，有一杯热茶和一只蜷着睡觉的小猫" : kind === "sea" ? "暖色夕阳照着平静的海面，小船停在岸边" : "暮色森林里的小木屋亮着暖灯，窗边的小猫安睡，石径通向门前"}>
      <defs><linearGradient id={skyId} x2="0" y2="1"><stop className="wb-sky-top" /><stop offset="1" className="wb-sky-bottom" /></linearGradient></defs>
      <rect width="900" height="390" fill={`url(#${skyId})`} />
      {kind === "hills" && <>
        <circle cx="683" cy="103" r="43" fill="#f8d8a2" />
        <path d="M0 209Q80 128 164 176T328 167Q423 67 522 154T722 147Q823 108 900 161V390H0Z" fill="#bec7b1" />
        <path d="M0 247Q122 147 231 222T428 203Q560 134 665 223T900 192V390H0Z" fill="#94ad9d" />
        <path d="M0 282Q128 226 264 267T520 263T900 254V390H0Z" fill="#b3c6ba" />
        <path d="M180 286Q405 259 687 278T900 270V356Q574 311 180 327Z" fill="#d0ded4" />
        <g fill="none" stroke="#f0eee1" strokeWidth="2" opacity=".65"><path d="M454 292h124m32 10h101m-377 7h148m169 14h92" /></g>
        <path d="M0 318Q152 287 302 323T600 327T900 316V390H0Z" fill="#789681" />
        <path d="M0 360Q190 320 368 360T728 352T900 346V390H0Z" fill="#63836e" />
        <g fill="#56765f"><path d="m82 187-35 86h70Zm0 38-43 77h87Z" /><path d="m148 225-27 65h54Zm0 30-34 59h68Z" /><path d="m832 183-35 86h70Zm0 38-43 77h87Z" /></g>
        <g stroke="#7b634b" strokeWidth="6" strokeLinecap="round"><path d="M565 285v59m120-59v59M555 286h140m-137 15h134m-128 16h122" /></g>
        <g fill="#e6c99b"><ellipse cx="510" cy="344" rx="24" ry="12" /><circle cx="493" cy="337" r="10" /><path d="m485 331 1-10 8 8m0-1 8-7 1 12" /></g>
        <path d="M519 345q25 5 14-7" fill="none" stroke="#c6a579" strokeWidth="6" strokeLinecap="round" />
        <g stroke="#e9dfb7" strokeWidth="2" strokeLinecap="round"><path d="m247 356 3-9m-3 9-5-5m498 14 2-10m0 7 5-4" /></g>
      </>}
      {kind === "rain" && <>
        <rect x="145" y="29" width="610" height="280" rx="10" fill="#839d98" />
        <path d="M152 220Q267 164 368 210T572 201T748 202V302H152Z" fill="#6e8980" />
        <path d="M152 259Q276 221 409 257T748 245V302H152Z" fill="#59766b" />
        <g stroke="#d5e2dc" strokeWidth="2" opacity=".45" strokeLinecap="round"><path d="m201 69-6 15m89 27-6 15m71-70-6 15m90 38-6 15m76-49-6 15m83 30-6 15m79-52-6 15m-446 78-6 15m96 25-6 15m86-37-6 15m94 37-6 15m73-47-6 15m94 18-6 15m83 20-6 15" /></g>
        <rect x="145" y="29" width="610" height="280" rx="10" fill="none" stroke="#d7c6a5" strokeWidth="16" />
        <path d="M450 35v268M153 169h594" stroke="#d7c6a5" strokeWidth="10" />
        <path d="M0 0h145q-26 110-4 244l-39 15Q58 125 82 0Zm900 0H755q26 110 4 244l39 15q44-134 20-259Z" fill="#dad4bf" />
        <path d="M0 317h900v73H0Z" fill="#c1ab89" /><path d="M107 307h686v16H107Z" fill="#e5d4b4" />
        <ellipse cx="303" cy="347" rx="60" ry="9" fill="#ac9676" opacity=".4" />
        <path d="M264 293h65l-7 45q-25 13-51 0Z" fill="#e9e2cd" /><path d="M329 301q30-5 23 20-6 10-27 5" fill="none" stroke="#e9e2cd" strokeWidth="8" />
        <ellipse cx="296" cy="294" rx="32" ry="6" fill="#958267" />
        <path d="M285 276q-12-12 0-25m18 26q12-13 0-27" fill="none" stroke="#f4ead8" strokeWidth="3" strokeLinecap="round" opacity=".65" />
        <ellipse cx="591" cy="334" rx="57" ry="23" fill="#caa77e" /><circle cx="554" cy="319" r="21" fill="#d9b98e" /><path d="m537 307 1-20 19 15m-1-2 17-13 1 24" fill="#d9b98e" />
        <path d="m542 321 7 2m8 0 7-2m51 16q42 18 26-9" fill="none" stroke="#99734f" strokeWidth="3" strokeLinecap="round" />
        <path d="M73 348h112v42H73Z" fill="#82917b" /><path d="M119 347q-31-30-6-49 17 17 6 49m6-3q-1-44 24-44 5 28-24 44" fill="#6c856e" />
      </>}
      {kind === "sea" && <>
        <circle cx="602" cy="146" r="48" fill="#f8cc99" />
        <path d="M0 206h900v184H0Z" fill="#a9c1b9" />
        <path d="M0 229q128-14 263-2t304 0 333-3v166H0Z" fill="#94b5ad" />
        <path d="M0 268q180-20 364 1t536-6v127H0Z" fill="#85a99e" />
        <path d="M0 204q54-39 109-6l36 9H0Z" fill="#879f90" />
        <g fill="none" stroke="#dce4d4" strokeWidth="2" strokeLinecap="round" opacity=".8"><path d="M509 217h158m-123 15h78m-485 13h182m91 23h167m141-21h133m-31 34h116" /></g>
        <path d="M0 325q172-48 378 0t522-4v69H0Z" fill="#ddcdab" /><path d="M0 317q172-48 378 0t522-4" fill="none" stroke="#e9e7d4" strokeWidth="8" />
        <path d="m164 321 111 1-18 25h-73Z" fill="#937d60" /><path d="m183 323 74 1" stroke="#e5d3b1" strokeWidth="6" strokeLinecap="round" />
        <path d="m215 325 61 37" stroke="#7e735c" strokeWidth="4" strokeLinecap="round" /><ellipse cx="279" cy="364" rx="15" ry="5" fill="#7e735c" transform="rotate(28 279 364)" />
        <g fill="#b1ad92"><ellipse cx="681" cy="359" rx="16" ry="7" /><ellipse cx="715" cy="369" rx="10" ry="5" /><ellipse cx="655" cy="373" rx="7" ry="4" /></g>
        <g stroke="#7c8d72" strokeWidth="3" strokeLinecap="round"><path d="m833 365-8-42m8 39 9-29m-9 30-17-20" /></g>
      </>}
      {kind === "cabin" && <>
        <circle cx="703" cy="72" r="26" fill="#eadcb0" /><circle cx="714" cy="64" r="23" fill="#687d7a" />
        <g fill="#cad4bd" opacity=".7"><circle cx="220" cy="53" r="2" /><circle cx="532" cy="36" r="1.6" /><circle cx="802" cy="122" r="1.8" /><circle cx="104" cy="98" r="1.5" /><circle cx="616" cy="99" r="1.5" /></g>
        <path d="M0 192Q135 114 267 181T535 160T900 171V390H0Z" fill="#596f66" />
        <g fill="#3f5b50"><path d="m78 79-58 154h116Zm0 60L7 287h142ZM208 114l-47 130h94Zm0 52-65 135h130ZM810 72l-59 160h118Zm0 64-73 161h146ZM714 148l-38 105h76Zm0 43-49 109h98Z" /></g>
        <path d="M0 311Q198 267 450 304T900 299V390H0Z" fill="#476351" />
        <path d="M295 222h316v105H295Z" fill="#a78d69" /><path d="m267 228 188-119 187 119Z" fill="#685c4c" /><path d="m286 220 169-102 164 102" fill="none" stroke="#c3ac81" strokeWidth="7" strokeLinecap="round" />
        <path d="M537 143v-48h32v70" fill="#8c806c" /><path d="M531 94h44v10h-44Z" fill="#b2a18a" />
        <g stroke="#887352" strokeWidth="3"><path d="M302 251h302m-302 24h302m-302 24h302" /></g>
        <rect x="333" y="242" width="77" height="58" rx="3" fill="#efd095" stroke="#6b604a" strokeWidth="6" /><path d="M371 244v55m-36-29h73" stroke="#ac8c5f" strokeWidth="3" />
        <rect x="491" y="242" width="77" height="58" rx="3" fill="#efd095" stroke="#6b604a" strokeWidth="6" /><path d="M529 244v55m-36-29h73" stroke="#ac8c5f" strokeWidth="3" />
        <path d="M432 254q20-16 40 0v74h-40Z" fill="#71664c" /><circle cx="463" cy="292" r="3" fill="#e5cd93" />
        <path d="M278 327h349v9H278Zm18 9h313v9H296Z" fill="#ae9b78" />
        <path d="M438 346h35l12 10h-63Zm-26 18h84l17 13H395Zm-29 22h144v4H383Z" fill="#a2a68c" />
        <ellipse cx="385" cy="291" rx="13" ry="6" fill="#ae8255" /><circle cx="376" cy="287" r="5" fill="#c49866" /><path d="m372 284 1-5 4 4m1 0 4-4v6" fill="#c49866" />
        <g fill="#324f40"><path d="m36 185-52 136h104Zm0 61-68 136h136Zm822-57-50 131h100Zm0 62-64 139h128Z" /></g>
        <g fill="#a2b096"><ellipse cx="179" cy="344" rx="20" ry="6" /><ellipse cx="690" cy="352" rx="24" ry="7" /></g>
      </>}
      <title>{scene.caption}</title>
    </svg>
  );
}
