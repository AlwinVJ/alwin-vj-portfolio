import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { FEATURED_PROJECTS } from "@/data/projects";
import { cn } from "@/lib/utils";
import { ProjectActionButtons, ProjectImageCard } from "./ProjectImageCard";
import { Reveal, SectionHeader } from "./primitives";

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
          {FEATURED_PROJECTS.map((p, i) => {
            const typeLabel = `${String(i + 1).padStart(2, "0")} / ${p.domain}`;
            const mediaCol = i % 2 !== 0 ? "lg:col-start-2" : "lg:col-start-1";
            const infoCol = i % 2 !== 0 ? "lg:col-start-1" : "lg:col-start-2";
            return (
              <Reveal key={p.id}>
                <article className="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-x-8">
                  <ProjectImageCard
                    id={p.id}
                    typeLabel={typeLabel}
                    title={p.title}
                    image={p.image}
                    showActions={false}
                    fillHeight
                    className={cn("lg:row-start-1", mediaCol)}
                  />
                  <ProjectActionButtons
                    id={p.id}
                    github={p.github}
                    demo={p.demo}
                    className={cn("lg:row-start-2", mediaCol)}
                  />
                  <div
                    data-project-info={p.id}
                    className={cn("mt-8 min-w-0 self-start lg:row-start-1 lg:mt-0", infoCol)}
                  >
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
                      {typeLabel}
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
                  </div>
                </article>
              </Reveal>
            );
          })}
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
