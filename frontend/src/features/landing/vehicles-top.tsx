/**
 * Top-down vehicles for the straight "Jejak Budaya" road. All point their
 * nose DOWN (the direction of travel) and are centred on their own canvas.
 */

const INK = "#15171c";
const NAVY = "#1d3f73";
const NAVY_DARK = "#152f57";
const GLASS = "#b9d8fb";
const GLASS_DARK = "#8fbdf2";
const LAMP = "#ffe7a8";

function Shadow({ w, h, rx }: { w: number; h: number; rx: number }) {
  return <rect x={-w / 2 + 3} y={-h / 2 + 5} width={w} height={h} rx={rx} fill={INK} opacity="0.22" />;
}

export function MotorTop() {
  return (
    <svg viewBox="-30 -70 60 140" className="h-auto w-full" aria-hidden="true">
      <Shadow w={26} h={120} rx={13} />
      {/* wheels */}
      <rect x="-6" y="-62" width="12" height="26" rx="6" fill={INK} />
      <rect x="-6" y="34" width="12" height="28" rx="6" fill={INK} />
      {/* body */}
      <path d="M-11 -40 C-13 -20 -13 10 -10 30 L10 30 C13 10 13 -20 11 -40 Z" fill="var(--primary)" />
      <path d="M-9 -38 C-10 -20 -10 6 -8 24 L-3 24 L-3 -38 Z" fill="#ffffff" opacity="0.18" />
      {/* seat */}
      <rect x="-7" y="-30" width="14" height="30" rx="7" fill={INK} />
      {/* rider: shoulders + helmet */}
      <ellipse cx="0" cy="2" rx="17" ry="9" fill={NAVY} />
      <circle cx="0" cy="4" r="9.5" fill="#ffffff" />
      <path d="M-9.5 4 A9.5 9.5 0 0 0 9.5 4 Z" fill="var(--primary)" />
      <rect x="-6" y="7" width="12" height="4" rx="2" fill={INK} opacity="0.8" />
      {/* handlebar + mirrors */}
      <path d="M-20 24 H20" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="-21" cy="22" r="3" fill={GLASS_DARK} stroke={INK} strokeWidth="1.5" />
      <circle cx="21" cy="22" r="3" fill={GLASS_DARK} stroke={INK} strokeWidth="1.5" />
      {/* headlight */}
      <ellipse cx="0" cy="34" rx="5" ry="3" fill={LAMP} />
    </svg>
  );
}

export function CarTop() {
  return (
    <svg viewBox="-34 -66 68 132" className="h-auto w-full" aria-hidden="true">
      <Shadow w={56} h={118} rx={18} />
      {/* wheels peeking out */}
      {[[-30, -40], [24, -40], [-30, 26], [24, 26]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="6" height="16" rx="3" fill={INK} />
      ))}
      {/* body */}
      <rect x="-27" y="-58" width="54" height="116" rx="18" fill="var(--accent)" />
      <rect x="-27" y="-58" width="54" height="116" rx="18" fill="url(#car-shine)" />
      <defs>
        <linearGradient id="car-shine" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      {/* rear window (top), roof, windshield (bottom = front) */}
      <path d="M-19 -44 Q0 -50 19 -44 L16 -30 Q0 -33 -16 -30 Z" fill={GLASS_DARK} />
      <rect x="-17" y="-28" width="34" height="38" rx="6" fill="var(--accent)" />
      <rect x="-17" y="-28" width="34" height="38" rx="6" fill="#000000" opacity="0.08" />
      <path d="M-18 14 Q0 10 18 14 L21 32 Q0 38 -21 32 Z" fill={GLASS} />
      <path d="M-12 16 L-6 30" stroke="#ffffff" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
      {/* mirrors */}
      <rect x="-33" y="8" width="7" height="5" rx="2" fill="var(--accent)" stroke={INK} strokeWidth="1" />
      <rect x="26" y="8" width="7" height="5" rx="2" fill="var(--accent)" stroke={INK} strokeWidth="1" />
      {/* lights */}
      <rect x="-22" y="50" width="11" height="5" rx="2.5" fill={LAMP} />
      <rect x="11" y="50" width="11" height="5" rx="2.5" fill={LAMP} />
      <rect x="-22" y="-56" width="10" height="4" rx="2" fill="var(--primary)" />
      <rect x="12" y="-56" width="10" height="4" rx="2" fill="var(--primary)" />
    </svg>
  );
}

export function BusTop() {
  return (
    <svg viewBox="-34 -96 68 192" className="h-auto w-full" aria-hidden="true">
      <Shadow w={58} h={182} rx={12} />
      {[[-32, -66], [26, -66], [-32, 52], [26, 52]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="6" height="18" rx="3" fill={INK} />
      ))}
      <rect x="-28" y="-90" width="56" height="180" rx="12" fill={NAVY} />
      <rect x="-28" y="-90" width="10" height="180" rx="5" fill="#ffffff" opacity="0.1" />
      {/* roof stripe + AC units */}
      <rect x="-6" y="-84" width="12" height="150" rx="4" fill="var(--primary)" />
      <rect x="-16" y="-62" width="32" height="20" rx="4" fill={NAVY_DARK} />
      <rect x="-16" y="-10" width="32" height="20" rx="4" fill={NAVY_DARK} />
      {[-58, -52, -6, 0].map((y) => (
        <path key={y} d={`M-12 ${y} H12`} stroke="#ffffff" strokeWidth="1.2" opacity="0.35" />
      ))}
      {/* windshield (front, bottom) */}
      <path d="M-24 72 Q0 66 24 72 L24 84 Q0 90 -24 84 Z" fill={GLASS} />
      <rect x="-22" y="86" width="10" height="3" rx="1.5" fill={LAMP} />
      <rect x="12" y="86" width="10" height="3" rx="1.5" fill={LAMP} />
      {/* mirrors */}
      <path d="M-28 66 L-34 62 V70 Z" fill={INK} />
      <path d="M28 66 L34 62 V70 Z" fill={INK} />
    </svg>
  );
}

export function PlaneTop() {
  return (
    <svg viewBox="-70 -80 140 160" className="h-auto w-full" aria-hidden="true">
      <g transform="translate(6 8)" opacity="0.2">
        <path d="M-6 -66 C-6 -74 6 -74 6 -66 L8 60 C8 72 -8 72 -8 60 Z M-66 4 L-6 -14 L6 -14 L66 4 L66 14 L6 6 L-6 6 L-66 14 Z M-24 -62 L-4 -66 L4 -66 L24 -62 L24 -54 L-24 -54 Z" fill={INK} />
      </g>
      {/* wings */}
      <path d="M-66 -4 L-7 -24 L7 -24 L66 -4 L66 6 L7 -2 L-7 -2 L-66 6 Z" fill={NAVY} />
      <path d="M-66 -4 L-7 -24 L-7 -14 L-66 2 Z" fill="#ffffff" opacity="0.15" />
      {/* engines */}
      <rect x="-38" y="-16" width="9" height="18" rx="4" fill={NAVY_DARK} />
      <rect x="29" y="-16" width="9" height="18" rx="4" fill={NAVY_DARK} />
      {/* tail (top, the back) */}
      <path d="M-26 -66 L-5 -72 L5 -72 L26 -66 L26 -58 L5 -60 L-5 -60 L-26 -58 Z" fill="var(--primary)" />
      {/* fuselage, nose down */}
      <path d="M-9 -74 C-9 -80 9 -80 9 -74 L10 56 C10 74 -10 74 -10 56 Z" fill="#ffffff" stroke={NAVY} strokeWidth="2.5" />
      <path d="M-9 -60 L-9 50" stroke="var(--primary)" strokeWidth="3" />
      {[-44, -32, -20, -8, 4, 16, 28, 40].map((y) => (
        <circle key={y} cx="3" cy={y} r="1.8" fill={NAVY} />
      ))}
      <path d="M-6 58 Q0 66 6 58 L5 52 Q0 54 -5 52 Z" fill={GLASS_DARK} />
    </svg>
  );
}
