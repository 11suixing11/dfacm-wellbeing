export function stationReturnTarget(value: string | null) {
  if (!value || value.length > 2048 || !/^\/(?!\/)/.test(value) || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
  try {
    const target = new URL(value, "https://dfacm.xyz");
    const pathname = target.pathname.replace(/^\/d\/[^/]+(?=\/)/, "");
    if (/%2f|%5c/i.test(target.pathname)) return null;
    const destinations = [
      { pattern: /^\/p\/[^/]+\/?$/, label: "回到刚才的题目" },
      { pattern: /^\/training(?:\/[^/]+)?\/?$/, label: "回到训练" },
      { pattern: /^\/workbench\/?$/, label: "回到训练工作台" },
      { pattern: /^\/mistakes\/?$/, label: "回到错题本" },
      { pattern: /^\/record(?:\/[^/]+)?\/?$/, label: "回到评测记录" },
      { pattern: /^\/ai\/(?:projects|examples)(?:\/[^/]+)?\/?$/, label: "回到 AI 实践" },
    ];
    const destination = destinations.find((entry) => entry.pattern.test(pathname));
    return destination ? { href: target.pathname + target.search + target.hash, label: destination.label } : null;
  } catch { return null; }
}
