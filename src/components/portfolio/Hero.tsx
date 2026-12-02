import { useState } from "react";
import { ArrowDownRight, Mail } from "lucide-react";
import profileCardDark from "@/assets/profile-card-dark.png";
import { PROFILE } from "@/data/profile";
import { cn } from "@/lib/utils";
import { BBox } from "./primitives";

function PerceptionBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle radial cyan workstation illumination behind portrait console */}
      <div className="absolute right-[8%] top-[18%] h-[520px] w-[520px] rounded-full bg-primary/[0.06] blur-3xl" />
      <div className="absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-primary/[0.04] blur-3xl" />

      {/* Low-contrast circular radar arcs and coordinate hairlines */}
      <svg
        className="absolute inset-0 h-full w-full text-primary"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Left radar reticle arcs */}
        <g opacity="0.16">
          <circle cx="-20" cy="430" r="190" stroke="currentColor" strokeWidth="1" />
          <circle cx="-20" cy="430" r="226" stroke="currentColor" strokeDasharray="3 7" strokeWidth="1" />
          <circle cx="-20" cy="430" r="262" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.75" />
          <line x1="0" y1="430" x2="275" y2="430" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.75" />
        </g>

        {/* Right peripheral radar dial arcs */}
        <g opacity="0.16">
          <circle cx="1450" cy="560" r="210" stroke="currentColor" strokeWidth="1" />
          <circle cx="1450" cy="560" r="245" stroke="currentColor" strokeDasharray="2 8" strokeWidth="1.2" />
          <circle cx="1450" cy="560" r="285" stroke="currentColor" strokeOpacity="0.5" strokeWidth="0.75" />
        </g>

        {/* Subtle geometric telemetry hairlines */}
        <g opacity="0.12" stroke="currentColor" strokeWidth="0.8">
          <line x1="120" y1="0" x2="290" y2="210" />
          <line x1="1140" y1="710" x2="1320" y2="900" />
          <line x1="560" y1="78" x2="880" y2="78" />
        </g>
      </svg>
    </div>
  );
}

const SPECIALISATIONS = [
  { id: "dl", label: "Deep Learning", desc: "Neural architectures and intelligent model development." },
  { id: "genai", label: "Generative AI", desc: "Generative models and multimodal intelligence." },
  { id: "agentic", label: "Agentic AI", desc: "Autonomous agents and intelligent workflows." },
  { id: "cv", label: "Computer Vision", desc: "Visual perception and image understanding." },
  { id: "robotics", label: "Robotics", desc: "Autonomous systems and robotic intelligence." },
] as const;

type SpecItem = (typeof SPECIALISATIONS)[number];

function SpecModuleButton({
  item,
  active,
  onSelect,
  className,
}: {
  item: SpecItem;
  active: boolean;
  onSelect: () => void;
  className?: string | undefined;
}) {
  return (
    <div
      className={cn(
        "clip-chamfer-sm p-px transition-all duration-200",
        active
          ? "bg-primary drop-shadow-[0_0_12px_rgba(53,221,235,0.45)]"
          : "bg-primary/40 hover:bg-primary/80",
        className,
      )}
    >
      <button
        type="button"
        role="tab"
        id={`spec-tab-${item.id}`}
        aria-selected={active}
        aria-controls="spec-panel"
        onClick={onSelect}
        className={cn(
          "flex w-full items-center justify-center clip-chamfer-sm px-2 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.07em] transition-colors duration-200 sm:text-[9.5px]",
          active
            ? "bg-primary font-semibold text-[#051018]"
            : "bg-[#07131d]/95 text-foreground/75 hover:bg-[#0b1e2c] hover:text-primary",
        )}
      >
        <span className="truncate">{item.label}</span>
      </button>
    </div>
  );
}

function SpecialisationTabs() {
  const [active, setActive] = useState(0);
  const current = SPECIALISATIONS[active] ?? SPECIALISATIONS[0];
  const topRow = SPECIALISATIONS.slice(0, 3);
  const bottomRow = SPECIALISATIONS.slice(3, 5);

  return (
    <div className="border-t border-primary/20 bg-gradient-to-b from-[#071520]/95 to-[#060e16] px-3.5 py-3">
      <div role="tablist" aria-label="Specialisations" className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          {topRow.map((s, idx) => (
            <SpecModuleButton
              key={s.id}
              item={s}
              active={idx === active}
              onSelect={() => setActive(idx)}
            />
          ))}
        </div>
        <div className="flex justify-center gap-2">
          {bottomRow.map((s, idx) => {
            const actualIndex = idx + 3;
            return (
              <SpecModuleButton
                key={s.id}
                item={s}
                active={actualIndex === active}
                onSelect={() => setActive(actualIndex)}
                className="w-[41%] sm:w-[37%]"
              />
            );
          })}
        </div>
      </div>
      <p
        id="spec-panel"
        role="tabpanel"
        aria-labelledby={`spec-tab-${current.id}`}
        key={current.id}
        className="mt-2.5 animate-in fade-in text-center font-mono text-[10px] leading-snug text-foreground/80 duration-300"
      >
        <span className="text-primary">&gt; </span>
        {current.desc}
      </p>
    </div>
  );
}

function Portrait() {
  return (
    <div id="portrait-card" className="relative mx-auto w-full max-w-[388px] lg:ml-auto lg:mr-0">
      <div className="clip-chamfer-md bg-primary/40 p-px shadow-[0_0_44px_-14px_rgba(53,221,235,0.28)]">
        <div className="clip-chamfer-md bg-[#060e16]/95">
          {/* Top perception camera bar */}
          <div className="flex items-center justify-between border-b border-primary/25 bg-[#07111a] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="text-foreground/75">CAM_01 // PERCEPTION</span>
            <span className="inline-flex items-center gap-1.5 text-accent">
              <span className="size-1.5 animate-blink rounded-full bg-accent shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              REC
            </span>
          </div>

          {/* Dominant portrait viewport with seamless edge integration */}
          <div className="relative aspect-[17/20] w-full overflow-hidden bg-[#060f16]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-tech-grid opacity-40" />
            <img
              src={profileCardDark}
              alt={`Portrait of ${PROFILE.name}`}
              className="relative h-full w-full scale-[1.05] object-cover object-[50%_14%] saturate-[0.66] contrast-[1.04]"
            />
            {/* Restrained edge & bottom integration veil */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_48%,rgba(6,14,22,0.68)_100%),linear-gradient(to_bottom,rgba(6,14,22,0.28)_0%,transparent_14%,transparent_74%,rgba(6,14,22,0.9)_100%)]"
            />
            {/* Subtle cyan bottom HUD illumination */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-primary/15 via-primary/[0.04] to-transparent"
            />
            <div
              aria-hidden="true"
              className="scanline pointer-events-none absolute inset-x-0 top-0 h-10 opacity-45"
            />
            <BBox
              label="HUMAN : 0.98"
              className="pointer-events-none absolute left-[19%] top-[11%] h-[53%] w-[62%]"
            />
          </div>

          {/* Five AI Specialisation Modules (2-row HUD layout) */}
          <SpecialisationTabs />

          {/* Bottom 3-column metadata strip */}
          <dl className="grid grid-cols-3 border-t border-primary/25 bg-[#040a10]/90 font-mono text-[10px] uppercase tracking-wider">
            {[
              ["ID", PROFILE.telemetry.id],
              ["LAT", PROFILE.telemetry.location],
              ["MODE", PROFILE.telemetry.mode],
            ].map(([k, v]) => (
              <div key={k} className="border-r border-primary/25 px-4 py-2.5 last:border-r-0">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 truncate font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden border-b border-border bg-tech-grid pb-20 pt-28 md:pt-36">
      <PerceptionBackdrop />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,388px)] lg:items-center lg:gap-12">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-accent">
            <span className="size-1.5 animate-blink rounded-full bg-accent" />
            {PROFILE.statusLabel}
          </div>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-primary">
            &gt; init identity_module --verbose
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            {PROFILE.name}
          </h1>
          <p className="mt-4 text-xl font-medium text-primary md:text-2xl">{PROFILE.title}</p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">{PROFILE.intro}</p>
          <p className="mt-4 max-w-xl border-l-2 border-primary pl-4 text-sm leading-relaxed text-foreground/80">
            {PROFILE.tagline}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 clip-chamfer-sm bg-primary px-6 py-3 font-mono text-sm font-medium uppercase tracking-wider text-primary-foreground transition-all hover:-translate-y-0.5 hover:drop-shadow-[0_0_12px_rgba(53,221,235,0.45)]"
            >
              Explore My Work <ArrowDownRight className="size-4 transition-transform group-hover:rotate-[-45deg]" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 border border-primary/40 bg-background/60 px-6 py-3 font-mono text-sm uppercase tracking-wider transition-colors hover:border-primary hover:text-primary"
            >
              Contact Me <Mail className="size-4" />
            </a>
          </div>
          <div className="mt-12 grid max-w-md grid-cols-3 gap-4 font-mono text-[10px] uppercase text-muted-foreground">
            <div>
              <span className="block text-foreground">VISION</span>perception
            </div>
            <div>
              <span className="block text-foreground">MODELS</span>learning
            </div>
            <div>
              <span className="block text-foreground">ROBOTICS</span>action
            </div>
          </div>
        </div>
        <Portrait />
      </div>
      <p className="absolute bottom-4 right-5 hidden font-mono text-[10px] text-muted-foreground md:block">
        X:0412 Y:0088 · FRAME 00:00:01
      </p>
    </section>
  );
}
