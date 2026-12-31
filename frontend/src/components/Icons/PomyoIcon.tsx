// Desenhos compartilhados por navegação, filtros, menus e avisos.
const art = {
  heart: (
    <>
      <path d="M12 21C8 18 2 14 2 8.8 2 3.4 8 1 12 6c4-5 10-2.6 10 2.8 0 5.2-6 9.2-10 12.2Z" fill="#ff7992" />
      <path d="M6 9q0-2 2-2" stroke="#fff" />
    </>
  ),
  water: (
    <>
      <path d="M12 2C9 7 4.8 11 4.8 15a7.2 7.2 0 0 0 14.4 0C19.2 11 15 7 12 2Z" fill="#81d9ed" />
      <path d="M8 15q0 2 2 3" stroke="#fff" />
    </>
  ),
  cookie: (
    <>
      <path d="M21 12a9.3 9.3 0 1 1-9-9q0 4 4 4 0 5 5 5Z" fill="#ffc678" />
      <path d="M8 9h.5m2 6h.5m4 1h.5M6 14h.5" strokeWidth="2.6" />
    </>
  ),
  ball: (
    <>
      <circle cx="12" cy="12" r="9.5" fill="#ff8b75"/>
      <path d="M3 10Q12 13 18 5q-5-4-10-1Q5 6 3 10Z" fill="#ffda7d" />
      <path d="M12 21Q9 14 18 5q5 5 2 12-3 4-8 4Z" fill="#81d9ed" />
      <circle cx="12" cy="10" r="2.5" fill="#fff7db" />
    </>
  ),
  tomato: (
    <>
      <ellipse cx="12" cy="14" rx="10" ry="8.5" fill="#fa6657" />
      <path d="M6 7q3-4 6-2l1-3 1 3q3-1 5 2l-5 1-2 3-2-3Z" fill="#9ada6e" />
      <path d="M7 14h.1m9.8 0h.1M10 16q2 2 4 0" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="14" r="8.5" fill="var(--icon-tint)" />
      <circle cx="12" cy="14" r="6" fill="var(--icon-light)" />
      <path d="M12 10v4l3 1M10 2h4m-2 0v3m6 2 2-2" />
    </>
  ),
  todo: (
    <>
      <rect x="4" y="4" width="16" height="18" rx="4" fill="var(--icon-light)" />
      <rect x="9" y="2" width="6" height="4" rx="2" fill="var(--icon-tint)" />
      <path d="m7 11 1.5 1.5 3-3M14 11h2m-9 6h9" />
    </>
  ),
  pet: (
    <>
      <path d="M12 15V8q-7 1-9-6 7-1 9 6 2-6 9-5-1 6-9 6" fill="var(--icon-leaf)" />
      <path d="M5 13h14l-2 8H7Z" fill="var(--icon-tint)" />
      <rect x="4" y="11" width="16" height="4" rx="2" fill="var(--icon-gold)" />
    </>
  ),
  stats: (
    <>
      <rect x="2" y="11" width="5" height="10" rx="2" fill="var(--icon-tint)" />
      <rect x="9.5" y="4" width="5" height="17" rx="2" fill="var(--icon-gold)" />
      <rect x="17" y="8" width="5" height="13" rx="2" fill="var(--icon-leaf)" />
    </>
  ),
  music: (
    <path d="M9 17V6l11-3v12M9 10l11-3M9 17a3.3 2.6 0 1 1-6 2 3.3 2.6 0 0 1 6-2m11-3a3.3 2.6 0 1 1-6 2 3.3 2.6 0 0 1 6-2" />
  ),
  sound: <path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12" />,
  mute: <path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5" />,
  settings: (
    <>
      <path d="M3 7h18M3 17h18" />
      <circle cx="9" cy="7" r="2.8" fill="var(--icon-gold)" />
      <circle cx="15" cy="17" r="2.8" fill="var(--icon-tint)" />
    </>
  ),
  head: (
    <>
      <path d="M5 14C6 0 18 0 19 14" fill="var(--icon-gold)" />
      <path d="M6 10q6-2 12 0v4H6Z" fill="var(--icon-tint)" />
      <ellipse cx="12" cy="16" rx="10" ry="3.5" fill="var(--icon-gold)" />
    </>
  ),
  companion: (
    <>
      <path d="M5 17c0-3 4-7 7-7s7 4 7 7c0 5-5 3-7 3s-7 2-7-3Z" fill="var(--icon-tint)" />
      <ellipse cx="4" cy="10" rx="2" ry="2.6" fill="var(--icon-gold)" />
      <ellipse cx="9" cy="5.6" rx="2" ry="2.6" fill="var(--icon-gold)" />
      <ellipse cx="15" cy="5.6" rx="2" ry="2.6" fill="var(--icon-gold)" />
      <ellipse cx="20" cy="10" rx="2" ry="2.6" fill="var(--icon-gold)" />
    </>
  ),
  face: (
    <>
      <path d="M2 10V7m20 3V7m-12 5q2-2 4 0" />
      <circle cx="6" cy="12" r="4.4" fill="#bdeaff" />
      <circle cx="18" cy="12" r="4.4" fill="#bdeaff" />
    </>
  ),
  palette: (
    <>
      <path d="M13 21C0 22-2 4 11 3c9-1 15 11 6 11-7 0 2 6-4 7Z" fill="var(--icon-light)" />
      {["#f98684", "#8bcb88", "#75bcec", "#b78ada"].map((v, i) => (
        <circle key={v} cx={[6, 10, 16, 8][i]} cy={[11, 7, 9, 16][i]} r="1.8" fill={v} stroke="none" />
      ))}
    </>
  ),
  expression: (
    <>
      <circle cx="12" cy="12" r="9" fill="var(--icon-gold)" />
      <path d="M8 10v1m8-1v1m-7 3q3 4 6 0" />
    </>
  ),
  scene: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="4" fill="#bfe6ff" />
      <circle cx="8" cy="9" r="2" fill="#ffda64" />
      <path d="m3 17 6-4 3 2 5-5 5 6-2 4H5Z" fill="var(--icon-leaf)" />
    </>
  ),
  star: <path d="m12 2 3.2 6.3 7 1-5 5 1.1 7-6.3-3.4-6.3 3.4 1.1-7-5-5 7-1Z" fill="var(--icon-gold)" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="3" fill="var(--icon-gold)" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
    </>
  ),
  check: <path d="m5 12 5 5L20 6" strokeWidth="3" />,
  sparkle: <path d="M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6" fill="var(--icon-gold)" />,
  leaf: <path d="M4 18Q0 8 21 3q-1 19-15 16M3 22l12-12" fill="#ffb06c" />,
  moon: <path d="M20.8 14A9.4 9.4 0 0 1 10 3.2 9.5 9.5 0 1 0 20.8 14Z" fill="var(--icon-gold)" />,
  winter: (
    <path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l3-2-1-4m12 14-1-4 3-2M4 13l3 2-1 4m12-14-1 4 3 2" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="5" fill="#ffda65" />
      <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="7" r="4" fill="#ffcca8" />
      <path d="M3 21a9 8 0 0 1 18 0Z" fill="#b5dafe" />
    </>
  ),
  bell: <path d="M5 11a7 7 0 0 1 14 0l2 6H3Zm5 9q2 3 4 0M12 2v2" fill="var(--icon-gold)" />,
  cloud: <path d="M6 19a5 5 0 0 1 0-10 7 7 0 0 1 13 1 4.6 4.6 0 0 1-1 9Z" fill="#bbe5fa" />,
  eye: (
    <>
      <path d="M2 12q10-15 20 0-10 15-20 0Z" fill="var(--icon-light)" />
      <circle cx="12" cy="12" r="3.5" fill="var(--icon-leaf)" />
    </>
  ),
  target: (
    <>
      <circle cx="11" cy="13" r="9" fill="var(--icon-tint)" />
      <circle cx="11" cy="13" r="5" fill="var(--icon-light)" />
      <path d="M11 13 21 3m0 4h-4V3" />
    </>
  ),
  edit: <path d="m4 15 12-12q2-2 5 3L9 19l-6 2Zm10-9 4 4M5 15l4 4" fill="var(--icon-gold)" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" fill="var(--icon-light)" />
      <path d="M3 10h18M8 3v4m8-4v4M8 15h2m4 0h2" />
    </>
  ),
  repeat: <path d="M3 13V9q0-3 3-3h14l-3-3m3 3-3 3M21 11v4q0 3-3 3H4l3 3m-3-3 3-3" />,
  plus: <path d="M4 12h16M12 4v16" strokeWidth="3" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  down: <path d="m6 9 6 6 6-6" />,
};
export type Glyph = keyof typeof art;
export function PomyoIcon({ name }: { name: Glyph }) {
  return (
    <svg
      className="pomyo-icon"
      data-icon={name}
      aria-hidden="true"
      width="1.25em"
      height="1.25em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {art[name]}
    </svg>
  );
}

const benefits: Record<string, Glyph> = {
  "🚫": "target",
  "🎨": "palette",
  "🎀": "head",
  "📈": "stats",
  "🎧": "music",
  "✅": "todo",
};
export function BenefitIcon({ id }: { id: string }) {
  return <PomyoIcon name={benefits[id] ?? "star"} />;
}
