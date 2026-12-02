import type { TimelineEntry } from "@/data/education";
import { Reveal, SectionHeader } from "./primitives";

export type { TimelineEntry };

export function Timeline({
  id,
  index,
  code,
  heading,
  note,
  entries,
  pointsLabel,
}: {
  id: string;
  index: string;
  code: string;
  heading: string;
  note: string;
  entries: TimelineEntry[];
  pointsLabel: string;
}) {
  return (
    <section id={id} className="border-b border-border py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader index={index} code={code} title={heading} note={note} />
        <ol className="relative border-l border-border">
          {entries.map((e, i) => (
            <li key={i} className="relative pb-12 pl-6 last:pb-0 md:pl-10">
              <span className="absolute -left-[5px] top-1.5 size-[9px] border border-primary bg-background" />
              <Reveal className="grid gap-4 md:grid-cols-[12rem_minmax(0,1fr)]">
                <div className="font-mono text-xs uppercase text-muted-foreground">
                  <p className="text-primary">{e.tag}</p>
                  <p className="mt-1">{e.period}</p>
                </div>
                <div className="min-w-0 border border-border bg-card/50 p-6 transition-colors hover:border-primary/50">
                  <h3 className="text-xl font-semibold">{e.title}</h3>
                  <p className="mt-1 text-muted-foreground">{e.org}</p>
                  <p className="mt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    // {pointsLabel}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {e.points.map((p, j) => (
                      <li key={j} className="flex gap-2">
                        <span className="font-mono text-primary">›</span>
                        <span className="text-muted-foreground">{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
