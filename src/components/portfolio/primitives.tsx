import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Corner brackets like a CV bounding box. */
export function BBox({
  label,
  className,
  children,
}: {
  label?: string | undefined;
  className?: string | undefined;
  children?: ReactNode | undefined;
}) {
  const c = "pointer-events-none absolute size-3.5 border-primary drop-shadow-[0_0_6px_rgba(53,221,235,0.45)]";
  return (
    <div className={cn("relative", className)}>
      <span className={cn(c, "left-0 top-0 border-l-[1.5px] border-t-[1.5px]")} />
      <span className={cn(c, "right-0 top-0 border-r-[1.5px] border-t-[1.5px]")} />
      <span className={cn(c, "bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]")} />
      <span className={cn(c, "bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]")} />
      {label && (
        <span className="absolute -top-6 left-0 bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-[0_0_10px_rgba(53,221,235,0.35)]">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("reveal", className)}>
      {children}
    </div>
  );
}

export function SectionHeader({
  index,
  code,
  title,
  note,
}: {
  index: string;
  code: string;
  title: string;
  note: string;
}) {
  return (
    <Reveal className="mb-12 grid gap-4 border-b border-border pb-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">
          [{index}] // {code}
        </p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">{title}</h2>
      </div>
      <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground">{note}</p>
    </Reveal>
  );
}

export function Placeholder({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  return <span className={cn("text-muted-foreground", className)}>{children}</span>;
}
