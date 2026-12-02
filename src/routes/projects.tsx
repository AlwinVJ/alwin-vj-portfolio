import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Github, ImageIcon } from "lucide-react";
import { BBox, Reveal } from "@/components/portfolio/primitives";
import { PROFILE } from "@/data/profile";
import { ARCHIVE_PROJECTS, PROJECT_CATEGORIES, type ArchiveProject } from "@/data/projects-archive";
import { cn } from "@/lib/utils";

const FILTERS = ["All Projects", ...PROJECT_CATEGORIES] as const;

export const Route = createFileRoute("/projects")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const c = search["category"];
    return typeof c === "string" && c ? { category: c } : {};
  },
  component: ProjectsPage,
});

function ProjectLinks({ p }: { p: ArchiveProject }) {
  const base =
    "inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors";
  return (
    <div className="mt-4 flex flex-wrap gap-2.5 pt-1">
      {p.github ? (
        <a
          href={p.github}
          target="_blank"
          rel="noreferrer"
          className={cn(base, "border border-border hover:border-primary hover:text-primary")}
        >
          <Github className="size-3.5" /> Repository
        </a>
      ) : (
        <span
          className={cn(base, "border border-dashed border-border text-muted-foreground")}
          aria-disabled="true"
        >
          <Github className="size-3.5" /> Repo soon
        </span>
      )}
      {p.demo && (
        <a
          href={p.demo}
          target="_blank"
          rel="noreferrer"
          className={cn(
            base,
            "bg-primary text-primary-foreground transition-transform hover:-translate-y-0.5",
          )}
        >
          <ExternalLink className="size-3.5" /> Live Demo
        </a>
      )}
    </div>
  );
}

function Thumb({ p }: { p: ArchiveProject }) {
  return (
    <div className="group/t relative aspect-[16/9] overflow-hidden border border-primary/25 bg-[#060d14] transition-colors duration-300 group-hover:border-primary/60">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30" />
      {p.image ? (
        <img
          src={p.image}
          alt={p.title}
          loading="lazy"
          className={cn(
            "relative h-full w-full object-contain transition-transform duration-500 group-hover/t:scale-[1.02]",
            p.hideTelemetryOverlay ? "p-2.5" : "px-2.5 pb-3.5 pt-7",
          )}
        />
      ) : (
        <div className="relative flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
          <ImageIcon className="size-7 stroke-1" />
          <span className="font-mono text-[10px] uppercase tracking-widest">[ Thumbnail ]</span>
        </div>
      )}
      {!p.hideTelemetryOverlay && (
        <BBox
          label={p.category.toLowerCase()}
          className="pointer-events-none absolute inset-x-2.5 bottom-2.5 top-7 opacity-70 transition-all duration-500 group-hover/t:inset-x-2 group-hover/t:bottom-2 group-hover/t:opacity-100"
        />
      )}
      <span className="absolute bottom-1 right-2.5 font-mono text-[10px] text-muted-foreground">{p.id}</span>
    </div>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Technology stack">
      {items.map((t, j) => (
        <li key={`${t}-${j}`} className="border border-border px-2 py-0.5 font-mono text-[10.5px]">
          {t}
        </li>
      ))}
    </ul>
  );
}

function CompactProjectCard({ project }: { project: ArchiveProject }) {
  return (
    <article className="group flex h-full min-w-0 flex-col border border-border/80 bg-card/30 p-4 transition-colors duration-200 hover:border-primary/50 hover:bg-card/55">
      <Thumb p={project} />
      <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.22em] text-primary">
        {project.category}
      </p>
      <h2 className="mt-1.5 line-clamp-2 text-lg font-semibold leading-snug tracking-tight">
        {project.title}
      </h2>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {project.description}
      </p>
      {project.highlight && (
        <p className="mt-2.5 line-clamp-2 border-l-2 border-primary pl-2.5 text-xs leading-relaxed text-foreground/85">
          {project.highlight}
        </p>
      )}
      <div className="mt-auto pt-1">
        <Stack items={project.stack} />
        <ProjectLinks p={project} />
      </div>
    </article>
  );
}

function ProjectsPage() {
  useEffect(() => {
    document.title = `Project Archive — ${PROFILE.name}, ${PROFILE.title}`;
  }, []);

  const { category } = Route.useSearch();
  const active = FILTERS.find((f) => f === category) ?? "All Projects";
  const list =
    active === "All Projects" ? ARCHIVE_PROJECTS : ARCHIVE_PROJECTS.filter((p) => p.category === active);

  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="fixed inset-x-0 top-3 z-50 px-3">
        <nav
          aria-label="Primary"
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 border border-border bg-background/80 px-4 py-2.5 backdrop-blur-md"
        >
          <Link
            to="/"
            className="group inline-flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4 shrink-0 transition-transform group-hover:-translate-x-1" />
            <span className="truncate">Back to Home</span>
          </Link>
          <span className="flex items-center gap-2 font-mono text-xs tracking-widest">
            <span className="size-2 shrink-0 bg-primary" /> {PROFILE.monogram}
          </span>
        </nav>
      </header>

      <main>
        <section className="relative border-b border-border bg-tech-grid pb-12 pt-32">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <Reveal className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">[05] // FULL_INDEX</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl md:text-7xl">
                Project Archive
              </h1>
              <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
                A running index of intelligent systems, AI engineering tools, and open-source interactive learning labs, logged as case files.
              </p>
            </Reveal>
            <Reveal>
              <BBox label="index.count" className="px-7 py-5">
                <p className="font-mono text-5xl font-semibold tabular-nums text-primary" aria-live="polite">
                  {String(list.length).padStart(2, "0")}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  of {String(ARCHIVE_PROJECTS.length).padStart(2, "0")} systems
                </p>
                <div className="scanline pointer-events-none absolute inset-x-0 top-0 h-8" />
              </BBox>
            </Reveal>
          </div>
        </section>

        <section aria-label="Projects" className="mx-auto max-w-6xl px-5 py-12">
          <div
            role="group"
            aria-label="Filter by category"
            className="mb-10 flex flex-wrap gap-2 border-b border-border pb-5"
          >
            {FILTERS.map((f) => (
              <Link
                key={f}
                to="/projects"
                search={f === "All Projects" ? {} : { category: f }}
                replace
                resetScroll={false}
                aria-pressed={active === f}
                className={cn(
                  "border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                  active === f
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-primary hover:text-foreground",
                )}
              >
                {f}
              </Link>
            ))}
          </div>

          {list.length === 0 ? (
            <p className="py-16 text-center font-mono text-sm text-muted-foreground">
              No systems logged in this category yet.
            </p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <li key={p.id} className="h-full">
                  <Reveal className="h-full">
                    <CompactProjectCard project={p} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
