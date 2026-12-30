"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";
import { Bus, Car, Motorbike, Plane } from "./vehicles";
import { BusTop, CarTop, MotorTop, PlaneTop } from "./vehicles-top";

type Vehicle = "motor" | "car" | "bus" | "plane";
type Chapter = { vehicle: Vehicle; stage: string; title: string; body: string; place: string; points: string[] };

const chapters: Record<"id" | "en", Chapter[]> = {
  id: [
    {
      vehicle: "motor",
      stage: "Tahap 01 · Bahan Belajar",
      title: "Mulai dari jalan kecil",
      body: "Kenali sapaan, ungkapan, dan konteks budaya lewat materi singkat. Seperti naik motor keliling kampung: dekat, ringan, dan penuh hal baru.",
      place: "Gang kampung",
      points: ["Catatan budaya dan ungkapan", "Dua bahasa: Indonesia dan Inggris", "Tandai selesai untuk membuka tahap berikutnya"],
    },
    {
      vehicle: "car",
      stage: "Tahap 02 · Latihan",
      title: "Pegang kemudi sendiri",
      body: "Susun respons yang tepat untuk situasi nyata. Jawaban salah tidak membocorkan kunci, jadi kamu benar-benar belajar memilih kata.",
      place: "Jalan kota",
      points: ["Susun kalimat dari potongan kata", "Pilih respons paling sopan", "XP hanya untuk jawaban benar pertama"],
    },
    {
      vehicle: "bus",
      stage: "Tahap 03 · Simulasi dan Misi",
      title: "Berangkat bersama",
      body: "Hadapi percakapan bercabang, kerjakan Misi Budaya, dan kumpulkan poin untuk tim lintas sekolahmu di Papan Tim.",
      place: "Terminal antarkota",
      points: ["Percakapan dengan umpan balik budaya", "Misi Teknologi, Bahasa, Kepemimpinan", "Poin tim dari XP bersama"],
    },
    {
      vehicle: "plane",
      stage: "Tahap 04 · Kuis Akhir dan Paspor",
      title: "Terbang ke budaya berikutnya",
      body: "Lulus kuis akhir, dapatkan stempel di Paspor Budaya, lalu lanjutkan jejakmu ke negara berikutnya.",
      place: "Langit lintas negara",
      points: ["Nilai lulus diatur per kuis", "Stempel otomatis saat budaya tuntas", "Buka budaya berikutnya"],
    },
  ],
  en: [
    {
      vehicle: "motor",
      stage: "Stage 01 · Learning Materials",
      title: "Start on the small roads",
      body: "Learn greetings, expressions, and cultural context through short materials. Like riding a scooter around the neighbourhood: close, light, and full of new things.",
      place: "Neighbourhood lane",
      points: ["Culture notes and expressions", "Two languages: Indonesian and English", "Mark complete to open the next stage"],
    },
    {
      vehicle: "car",
      stage: "Stage 02 · Practice",
      title: "Take the wheel yourself",
      body: "Build the right response for real situations. Wrong answers never reveal the key, so you really learn to choose your words.",
      place: "City road",
      points: ["Build sentences from word tiles", "Choose the most polite response", "XP only for first correct answers"],
    },
    {
      vehicle: "bus",
      stage: "Stage 03 · Simulation and Missions",
      title: "Travel together",
      body: "Face branching conversations, complete Culture Missions, and earn points for your cross-school team on the Team Board.",
      place: "Intercity terminal",
      points: ["Conversations with cultural feedback", "Technology, Language, Leadership missions", "Team points from shared XP"],
    },
    {
      vehicle: "plane",
      stage: "Stage 04 · Final Quiz and Passport",
      title: "Fly to the next culture",
      body: "Pass the final quiz, earn a stamp in your Culture Passport, then continue your trail to the next country.",
      place: "Skies between countries",
      points: ["Pass mark set per quiz", "Stamp awarded when a culture is complete", "Unlock the next culture"],
    },
  ],
};

const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getWide = () => window.matchMedia("(min-width: 768px)").matches;

function VehicleArt({ kind }: { kind: Vehicle }) {
  if (kind === "motor") return <Motorbike />;
  if (kind === "car") return <Car />;
  if (kind === "bus") return <Bus />;
  return <Plane />;
}

/** Top-down art for the rider on the road; each kind keeps its own width. */
function RoadVehicle({ kind, wide }: { kind: Vehicle; wide: boolean }) {
  const width = {
    motor: wide ? "w-14" : "w-8",
    car: wide ? "w-[4.5rem]" : "w-10",
    bus: wide ? "w-[4.5rem]" : "w-10",
    plane: wide ? "w-44" : "w-24",
  }[kind];
  return (
    <div className={width}>
      {kind === "motor" && <MotorTop />}
      {kind === "car" && <CarTop />}
      {kind === "bus" && <BusTop />}
      {kind === "plane" && <PlaneTop />}
    </div>
  );
}

function Scene({ kind, place }: { kind: Vehicle; place: string }) {
  const bg = {
    motor: "bg-[#eef6ff] dark:bg-[#111c2b]",
    car: "bg-[#f4f7fb] dark:bg-[#121722]",
    bus: "bg-[#fff6ec] dark:bg-[#1a1612]",
    plane: "bg-[#dcefff] dark:bg-[#0d1a2c]",
  }[kind];
  return (
    <div className={cn("relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border", bg)} aria-hidden="true">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        {kind !== "car" && <circle cx="330" cy="62" r="26" fill="#ffd36e" opacity={kind === "plane" ? 0.9 : 1} />}
        {kind === "motor" && (
          <>
            {[200, 370].map((x) => (
              <g key={x}>
                <rect x={x - 3} y="150" width="6" height="40" fill="#8a5a3b" />
                <circle cx={x} cy="146" r="18" fill="#6fae5c" />
                <circle cx={x - 9} cy="154" r="12" fill="#5d9d4d" />
              </g>
            ))}
            <path d="M0 200 C80 160 150 185 220 168 C290 152 340 178 400 160 V300 H0 Z" fill="#cfe8c5" />
            <path d="M0 225 C100 205 180 222 260 210 C320 202 360 215 400 208 V300 H0 Z" fill="#b5dba8" />
            {[40, 250].map((x) => (
              <g key={x}>
                <rect x={x} y="170" width="80" height="58" fill="#ffffff" />
                <path d={`M${x - 10} 174 L${x + 40} 132 L${x + 90} 174 Z`} fill="var(--primary)" />
                <rect x={x + 30} y="196" width="20" height="32" fill="#1d3f73" />
              </g>
            ))}
          </>
        )}
        {kind === "car" &&
          [[10, 120, 70], [90, 70, 80], [180, 140, 60], [250, 50, 90], [345, 110, 60]].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={240 - y} fill="#d9e2ef" />
              {Array.from({ length: Math.floor((220 - y) / 30) }).map((_, i) => (
                <rect key={i} x={x + 10} y={y + 14 + i * 30} width={w - 20} height="10" fill="#ffffff" opacity="0.8" />
              ))}
            </g>
          ))}
        {kind === "bus" && (
          <>
            <g>
              <rect x="377" y="150" width="6" height="40" fill="#8a5a3b" />
              <circle cx="380" cy="146" r="18" fill="#6fae5c" />
            </g>
            <path d="M0 170 C120 130 220 160 400 130 V240 H0 Z" fill="#f3dcc2" />
            <rect x="40" y="120" width="250" height="14" rx="5" fill="var(--primary)" />
            {[56, 160, 270].map((x) => (
              <rect key={x} x={x} y="134" width="9" height="106" fill="#1d3f73" />
            ))}
            <rect x="330" y="150" width="7" height="90" fill="#1d3f73" />
            <rect x="306" y="128" width="56" height="28" rx="5" fill="#1d3f73" />
            <text x="334" y="147" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">BUS</text>
          </>
        )}
        {kind === "plane" &&
          [[70, 70, 1], [280, 50, 0.8], [190, 160, 1.2], [340, 200, 0.9], [60, 230, 0.9]].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
              <ellipse cx="0" cy="0" rx="56" ry="20" fill="#ffffff" />
              <ellipse cx="-30" cy="5" rx="32" ry="16" fill="#ffffff" />
              <ellipse cx="32" cy="6" rx="36" ry="16" fill="#ffffff" />
            </g>
          ))}
        {kind !== "plane" && <rect x="0" y="240" width="400" height="60" fill="#3a3f4b" />}
        {kind !== "plane" && <path d="M0 270 H400" stroke="#f9dca4" strokeWidth="4" strokeDasharray="26 22" />}
      </svg>
      <div className={cn("absolute w-[46%]", kind === "plane" ? "left-[27%] top-[34%]" : "bottom-[8%] left-[27%]")}>
        <div className="aspect-[240/140]"><VehicleArt kind={kind} /></div>
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#15171c]">{place}</span>
    </div>
  );
}

/**
 * "Jejak Budaya" as a straight road down the middle of the section. Content
 * scrolls normally (nothing is pinned); the vehicle eases toward the reading
 * line every frame, so it glides instead of jumping, and changes from scooter
 * to car to bus to plane as it passes each chapter. The last stretch is a
 * dotted flight path.
 */
export function JourneyRoad({ locale }: { locale: "id" | "en" }) {
  const list = chapters[locale];
  const wide = useSyncExternalStore(subscribeWide, getWide, () => true);
  const rootRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [wobble, setWobble] = useState(false);

  useEffect(() => {
    let frame = 0;
    let current = -1;
    let last = -1;
    let wobbleTimer = 0;

    const target = () => {
      const root = rootRef.current;
      if (!root) return 0;
      const rect = root.getBoundingClientRect();
      const y = window.innerHeight * 0.55 - rect.top;
      return Math.min(rect.height - 40, Math.max(40, y));
    };

    const pickChapter = (y: number) => {
      const root = rootRef.current;
      if (!root) return;
      const top = root.getBoundingClientRect().top;
      let index = 0;
      chapterRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top - top <= y + 60) index = i;
      });
      if (index !== last) {
        if (last !== -1) {
          setWobble(true);
          window.clearTimeout(wobbleTimer);
          wobbleTimer = window.setTimeout(() => setWobble(false), 420);
        }
        last = index;
        setActive(index);
      }
    };

    const tick = () => {
      frame = 0;
      const rider = riderRef.current;
      if (!rider) return;
      const goal = target();
      current = current < 0 ? goal : current + (goal - current) * 0.16;
      if (Math.abs(goal - current) < 0.4) current = goal;
      rider.style.transform = `translate3d(0, ${current.toFixed(1)}px, 0)`;
      pickChapter(current);
      if (current !== goal) frame = window.requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(schedule);
    if (rootRef.current) ro.observe(rootRef.current);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.clearTimeout(wobbleTimer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [list.length]);

  const kind = list[active].vehicle;
  const roadX = wide ? "left-1/2" : "left-[30px]";

  return (
    <div ref={rootRef} className="relative mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-8">
      {/* straight road, then a dotted flight path for the last chapter */}
      <div aria-hidden="true" className={cn("pointer-events-none absolute bottom-0 top-0 -translate-x-1/2", roadX, wide ? "w-24" : "w-12")}>
        <div className="absolute inset-x-0 top-0 h-[76%] rounded-b-full bg-[#3a3f4b] dark:bg-[#2c313b]">
          <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,#f9dca4_0_18px,transparent_18px_36px)]" />
        </div>
        <div className="absolute bottom-0 left-1/2 top-[77%] w-[3px] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,var(--primary)_0_4px,transparent_4px_14px)]" />
      </div>

      {/* rider: moves only along the road (vertical), eased per frame */}
      <div ref={riderRef} className={cn("pointer-events-none absolute top-0 z-20 will-change-transform", roadX)} aria-hidden="true">
        <div className={cn("flex -translate-x-1/2 -translate-y-1/2 justify-center", wobble && "animate-[vehicle-wobble_420ms_ease-out]")}>
          <div key={kind} className="animate-[vehicle-drop_420ms_cubic-bezier(.2,.8,.2,1)] drop-shadow-[0_6px_10px_rgba(0,0,0,0.18)]">
            <RoadVehicle kind={kind} wide={wide} />
          </div>
        </div>
      </div>

      <ol className="relative z-10 space-y-16 md:space-y-28">
        {list.map((c, i) => {
          const cardLeft = i % 2 === 0;
          return (
            <li
              key={c.vehicle}
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
              className="grid items-center gap-6 pl-14 md:grid-cols-2 md:gap-x-44 md:pl-0"
            >
              <Reveal variant={cardLeft ? "left" : "right"} className={cn(!cardLeft && "md:order-2")}>
                <article
                  className={cn(
                    "rounded-3xl border bg-surface p-6 shadow-[var(--shadow-sm)] transition-all duration-500 sm:p-8",
                    active === i ? "border-primary shadow-[var(--shadow-lg)]" : "border-border"
                  )}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{c.stage}</p>
                  <h3 className="display-lg mt-3 text-[1.75rem] text-fg sm:text-[2.25rem]">{c.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">{c.body}</p>
                  <ul className="mt-5 space-y-2">
                    {c.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm text-fg">
                        <span className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
              <Reveal variant={cardLeft ? "right" : "left"} delay={120} className={cn("hidden md:block", !cardLeft && "md:order-1")}>
                <Scene kind={c.vehicle} place={c.place} />
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
