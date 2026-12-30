/**
 * Side-view vehicles for the "Jejak Budaya" scene cards. All face right on a
 * 240x140 canvas so they can sit in the same slot.
 */

const INK = "#15171c";
const RIM = "#d5dae2";
const NAVY = "#1d3f73";
const NAVY_DARK = "#152f57";
const GLASS = "#b9d8fb";
const GLASS_DARK = "#8fbdf2";
const LAMP = "#ffe7a8";
const SKIN = "#e8b48a";

function Wheel({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={INK} />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="#2b2f38" />
      <circle cx={cx} cy={cy} r={r * 0.46} fill={RIM} />
      {[0, 60, 120].map((a) => (
        <path
          key={a}
          d={`M${cx} ${cy - r * 0.44}V${cy + r * 0.44}`}
          stroke="#9aa3b2"
          strokeWidth={1.6}
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.14} fill="#6b7280" />
    </g>
  );
}

function GroundShadow({ cx, rx }: { cx: number; rx: number }) {
  return <ellipse cx={cx} cy="129" rx={rx} ry="5" fill={INK} opacity="0.16" />;
}

export function Motorbike() {
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden="true">
      <GroundShadow cx={122} rx={90} />
      {/* rider */}
      <path d="M98 70 L112 42 C114 36 120 34 126 36 L138 40 L146 62 L128 66 L120 56 L112 74 Z" fill={NAVY} />
      <path d="M112 74 L104 96 L114 98 L126 72 Z" fill={NAVY_DARK} />
      <path d="M138 44 L156 54 L152 60 L136 52 Z" fill={SKIN} />
      <circle cx="128" cy="26" r="14" fill="#ffffff" />
      <path d="M114 26 A14 14 0 0 1 142 26 L142 28 L114 28 Z" fill="var(--primary)" />
      <path d="M132 24 H143 V31 C138 32 134 31 132 29 Z" fill={INK} opacity="0.85" />
      {/* fork + handlebar */}
      <path d="M164 50 L184 106" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M156 50 H170" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      {/* body */}
      <path
        d="M36 100 C36 84 54 74 80 74 L134 74 L154 54 L170 54 L174 94 C162 88 150 90 146 100 L98 100 C92 92 82 88 70 88 C54 88 42 94 36 100 Z"
        fill="var(--primary)"
      />
      <path d="M44 92 C50 84 62 80 80 80 L130 80 L126 86 L80 86 C64 86 54 90 44 96 Z" fill="#ffffff" opacity="0.22" />
      <rect x="76" y="64" width="54" height="12" rx="6" fill={INK} />
      <path d="M166 58 L178 58 L176 70 L166 70 Z" fill="var(--primary-dark)" />
      <ellipse cx="178" cy="64" rx="5" ry="6" fill={LAMP} stroke={INK} strokeWidth="1.5" />
      <path d="M40 98 H28" stroke="#9aa3b2" strokeWidth="4" strokeLinecap="round" />
      <Wheel cx={62} cy={108} r={20} />
      <Wheel cx={186} cy={108} r={20} />
    </svg>
  );
}

export function Car() {
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="car-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <GroundShadow cx={122} rx={104} />
      <path
        d="M20 100 L20 84 C20 74 28 70 38 68 L72 62 L98 38 C103 33 110 31 117 31 L158 31 C166 31 172 35 176 41 L194 64 L212 68 C221 70 226 78 226 87 L226 100 C226 104 222 107 218 107 L201 107 C199 93 191 86 178 86 C165 86 157 93 155 107 L87 107 C85 93 77 86 64 86 C51 86 43 93 41 107 L27 107 C23 107 20 104 20 100 Z"
        fill="var(--accent)"
      />
      <path
        d="M20 100 L20 84 C20 74 28 70 38 68 L72 62 L98 38 C103 33 110 31 117 31 L158 31 C166 31 172 35 176 41 L194 64 L212 68 C221 70 226 78 226 87 L226 100 C226 104 222 107 218 107 L201 107 C199 93 191 86 178 86 C165 86 157 93 155 107 L87 107 C85 93 77 86 64 86 C51 86 43 93 41 107 L27 107 C23 107 20 104 20 100 Z"
        fill="url(#car-body)"
      />
      <path d="M80 64 L103 42 C105 40 108 39 111 39 L134 39 L134 64 Z" fill={GLASS} />
      <path d="M141 39 L157 39 C161 39 164 41 166 44 L180 64 L141 64 Z" fill={GLASS_DARK} />
      <path d="M96 60 L112 44 M108 60 L122 46" stroke="#ffffff" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
      <path d="M137 40 V104" stroke={INK} strokeWidth="1.5" opacity="0.25" />
      <path d="M92 76 H106 M150 76 H164" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <path d="M210 74 C216 74 222 78 224 84 L210 84 Z" fill={LAMP} />
      <rect x="20" y="78" width="8" height="10" rx="2" fill="var(--primary)" />
      <rect x="182" y="96" width="44" height="6" rx="3" fill={INK} opacity="0.25" />
      <Wheel cx={64} cy={108} r={19} />
      <Wheel cx={178} cy={108} r={19} />
    </svg>
  );
}

export function Bus() {
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden="true">
      <GroundShadow cx={120} rx={112} />
      <rect x="10" y="24" width="220" height="84" rx="14" fill={NAVY} />
      <rect x="10" y="24" width="220" height="16" rx="8" fill="#ffffff" opacity="0.1" />
      <rect x="18" y="16" width="70" height="10" rx="4" fill={NAVY_DARK} />
      <rect x="10" y="84" width="220" height="10" fill="var(--primary)" />
      {[20, 54, 88, 122, 156].map((x) => (
        <g key={x}>
          <rect x={x} y="36" width="28" height="32" rx="5" fill={GLASS} />
          <path d={`M${x + 5} 62 L${x + 18} 40`} stroke="#ffffff" strokeWidth="2.5" opacity="0.5" strokeLinecap="round" />
        </g>
      ))}
      <path d="M192 36 H214 C221 36 226 41 226 48 V76 H192 Z" fill={GLASS_DARK} />
      <rect x="192" y="76" width="14" height="30" fill={NAVY_DARK} />
      <path d="M199 80 V102" stroke={GLASS} strokeWidth="1.5" opacity="0.6" />
      <rect x="214" y="80" width="12" height="7" rx="2" fill={LAMP} />
      <path d="M228 40 L236 36 V52 L230 52" stroke={INK} strokeWidth="2.5" fill="none" />
      <text x="70" y="80" fontSize="9" fontWeight="700" fill="#ffffff" opacity="0.85" letterSpacing="1.5">CULTUREBRIDGE</text>
      <Wheel cx={56} cy={108} r={17} />
      <Wheel cx={184} cy={108} r={17} />
    </svg>
  );
}

export function Plane() {
  return (
    <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden="true">
      <path d="M106 62 L134 62 L112 28 L96 28 Z" fill={NAVY_DARK} />
      <path
        d="M16 76 C16 67 27 61 42 61 L188 61 C210 61 228 70 234 76 C228 82 210 91 188 91 L42 91 C27 91 16 85 16 76 Z"
        fill="#ffffff"
        stroke={NAVY}
        strokeWidth="3"
      />
      <path d="M42 64 H188 C204 64 216 68 224 72" stroke={RIM} strokeWidth="3" fill="none" opacity="0.8" />
      <path d="M24 63 L44 63 L36 24 L22 24 Z" fill="var(--primary)" />
      <path d="M22 80 L52 80 L40 93 L24 93 Z" fill="var(--primary)" opacity="0.9" />
      <path d="M92 80 L142 80 L104 128 L80 128 Z" fill={NAVY} />
      <rect x="104" y="98" width="22" height="11" rx="5" fill={NAVY_DARK} />
      {[54, 69, 84, 99, 114, 129, 144, 159, 174].map((x) => (
        <rect key={x} x={x - 3} y="68" width="7" height="8" rx="3" fill={NAVY} />
      ))}
      <path d="M204 65 C214 67 223 71 228 75 L204 75 Z" fill={GLASS_DARK} stroke={NAVY} strokeWidth="2" />
      <path d="M42 85 H192" stroke="var(--primary)" strokeWidth="3" />
    </svg>
  );
}
