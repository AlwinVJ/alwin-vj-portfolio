import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ResumeButton } from "./ResumeButton";

export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

function HudEmblem() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 24"
      className="h-5 w-6 shrink-0 text-primary drop-shadow-[0_0_8px_rgba(53,221,235,0.45)]"
      fill="none"
    >
      <path d="M14 2L26 22H2L14 2Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M14 8.5L20.5 19.5H7.5L14 8.5Z" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.4" />
      <path d="M10.5 19.5H17.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Nav() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:px-5">
      <div className="mx-auto max-w-[77rem] clip-chamfer-md bg-primary/35 p-px shadow-[0_0_28px_-8px_rgba(53,221,235,0.28)]">
        <nav
          aria-label="Primary"
          className="clip-chamfer-md flex items-center justify-between gap-2 bg-[#060e15]/92 px-3 py-2 backdrop-blur-md lg:gap-3 lg:px-5"
        >
          <a
            href="#home"
            aria-label={PROFILE.name}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-mono text-xs tracking-[0.18em] text-foreground transition-colors hover:text-primary"
          >
            <HudEmblem />
            <span className="md:hidden lg:inline">{PROFILE.monogram}</span>
          </a>

          <ul className="hidden items-center md:flex">
            {SECTIONS.map((s, i) => {
              const isActive = active === s.id;
              return (
                <li
                  key={s.id}
                  className={cn(i < SECTIONS.length - 1 && "border-r border-primary/20")}
                >
                  <a
                    href={`#${s.id}`}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "group relative block whitespace-nowrap px-2 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors lg:px-4 lg:tracking-[0.14em]",
                      isActive
                        ? "font-medium text-primary drop-shadow-[0_0_8px_rgba(53,221,235,0.45)]"
                        : "text-foreground/70 hover:text-primary",
                    )}
                  >
                    {s.label}
                    <span
                      className={cn(
                        "absolute inset-x-2 -bottom-[9px] h-[3px] clip-chamfer-sm bg-primary shadow-[0_0_10px_#35ddeb] transition-transform duration-200 lg:inset-x-4",
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50",
                      )}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-4 md:flex">
            <ResumeButton />
            <span className="hidden items-center gap-1.5 font-mono text-[10px] tracking-wider text-muted-foreground lg:flex">
              <span className="size-1.5 animate-blink rounded-full bg-accent" />
              SYS.ONLINE
            </span>
          </div>

          <button
            type="button"
            className="border border-primary/40 bg-primary/10 p-1.5 text-primary transition-colors hover:bg-primary/20 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-[77rem] clip-chamfer-md bg-primary/35 p-px md:hidden">
          <ul className="clip-chamfer-md bg-[#060e15]/95 p-2 backdrop-blur-md">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="border-b border-primary/15 last:border-b-0">
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block px-3 py-3 font-mono text-sm uppercase tracking-wider transition-colors",
                    active === s.id ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className="mr-2 opacity-50">0{i}</span>
                  {s.label}
                </a>
              </li>
            ))}
            <li className="px-3 pb-2 pt-3">
              <ResumeButton className="w-full" />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
