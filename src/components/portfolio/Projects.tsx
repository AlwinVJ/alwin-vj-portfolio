import { ArrowRight, ExternalLink, Github, ImageIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { FEATURED_PROJECTS } from "@/data/projects";
import { cn } from "@/lib/utils";
import { BBox, Reveal, SectionHeader } from "./primitives";

export function Projects() {
  return (
    <section id="projects" className="relative border-b border-border bg-tech-grid py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          index="02"
          code="DEPLOYED_SYSTEMS"
          title="Projects"
          note="Selected systems across computer vision, AI platforms and interactive learning. Each entry is a full-width case file."
        />
        <div className="space-y-20">
          {FEATURED_PROJECTS.map((p, i) => (
            <Reveal key={p.id}>
              <article
                className={cn(
                  "grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center",
                  i % 2 !== 0 && "lg:[&>*:first-child]:order-2",
                )}
              >
                <div className="group relative aspect-[16/10] overflow-hidden border border-border bg-card">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                      <ImageIcon className="size-10 stroke-1" />
                      <span className="font-mono text-xs uppercase tracking-widest">[ Project Thumbnail ]</span>
                    </div>
                  )}
                  <BBox
                    label={`${p.domain.toLowerCase()} · ${(0.91 + i * 0.03).toFixed(2)}`}
                    className="absolute inset-[12%] opacity-60 transition-all duration-500 group-hover:inset-[8%] group-hover:opacity-100"
                  />
                  <div className="scanline absolute inset-x-0 top-0 h-12 opacity-0 group-hover:opacity-100" />
                  <span className="absolute bottom-2 right-3 font-mono text-[10px] text-muted-foreground">{p.id}</span>
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
                    {String(i + 1).padStart(2, "0")} / {p.domain}
                  </p>
                  <h3 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{p.title}</h3>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{p.description}</p>
                  {p.highlights.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-l border-border pl-3 text-xs leading-relaxed text-foreground/80">
                      {p.highlights.map((h) => (
                        <li key={h} className="flex gap-2">
                          <span className="font-mono text-primary">›</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technology stack">
                    {p.stack.map((t) => (
                      <li key={t} className="border border-border px-2 py-1 font-mono text-xs">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {p.github ? (
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors hover:border-primary hover:text-primary"
                      >
                        <Github className="size-4" /> Repository
                      </a>
                    ) : (
                      <span
                        className="inline-flex items-center gap-2 border border-dashed border-border px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted-foreground"
                        aria-disabled="true"
                      >
                        <Github className="size-4" /> Repo soon
                      </span>
                    )}
                    {p.demo && (
                      <a
                        href={p.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-primary px-4 py-2 font-mono text-xs uppercase tracking-wider text-primary-foreground transition-transform hover:-translate-y-0.5"
                      >
                        <ExternalLink className="size-4" /> Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-20 flex justify-center">
          <Link
            to="/projects"
            className="group inline-flex items-center gap-3 border border-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Explore More Projects
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
