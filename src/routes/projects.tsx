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
    "inline-flex items-center gap-2 px-3 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors";
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {p.github ? (
        <a
          href={p.github}
          target="_blank"
          rel="noreferrer"
          className={cn(base, "border border-border hover:border-primary hover:text-primary")}
        >
          <Github className="size-4" /> Repository
        </a>
      ) : (
        <span
          className={cn(base, "border border-dashed border-border text-muted-foreground")}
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
          className={cn(
            base,
            "bg-primary text-primary-foreground transition-transform hover:-translate-y-0.5",
          )}
        >
          <ExternalLink className="size-4" /> Live Demo
        </a>
      )}
    </div>
  );
}

function Thumb({ p, big = false }: { p: ArchiveProject; big?: boolean | undefined }) {
  return (
    <div
      className={cn(
        "group/t relative aspect-[16/9] overflow-hidden border border-primary/25 bg-[#060d14] transition-colors duration-300 hover:border-primary/65",
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30" />
      {p.image ? (
        <img
          src={p.image}
          alt={p.title}
          loading="lazy"
          className={cn(
            "relative h-full w-full object-contain transition-transform duration-500 group-hover/t:scale-[1.02]",
            big ? "px-3 pb-4 pt-8 sm:px-4 sm:pb-5 sm:pt-9" : "px-2.5 pb-3.5 pt-7",
          )}
        />
      ) : (
        <div className="relative flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
          <ImageIcon className={cn("stroke-1", big ? "size-10" : "size-7")} />
          <span className="font-mono text-[10px] uppercase tracking-widest">[ Thumbnail ]</span>
        </div>
      )}
      <BBox
        label={p.category.toLowerCase()}
        className="pointer-events-none absolute inset-x-2.5 bottom-2.5 top-7 opacity-70 transition-all duration-500 group-hover/t:inset-x-2 group-hover/t:bottom-2 group-hover/t:opacity-100"
      />
      <span className="absolute bottom-1 right-3 font-mono text-[10px] text-muted-foreground">{p.id}</span>
    </div>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technology stack">
      {items.map((t, j) => (
        <li key={`${t}-${j}`} className="border border-border px-2 py-1 font-mono text-[11px]">
          {t}
        </li>
      ))}
    </ul>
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
  const featured = list.filter((p) => p.featured);
  const rest = list.filter((p) => !p.featured);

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
        <section className="relative border-b border-border bg-tech-grid pb-16 pt-36">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <Reveal className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">[05] // FULL_INDEX</p>
              <h1 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl md:text-8xl">
                Project Archive
              </h1>
              <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
                A running index of intelligent systems, AI engineering tools, and open-source interactive learning labs, logged as case files.
              </p>
            </Reveal>
            <Reveal>
              <BBox label="index.count" className="px-8 py-6">
                <p className="font-mono text-6xl font-semibold tabular-nums text-primary" aria-live="polite">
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

        <section aria-label="Projects" className="mx-auto max-w-6xl px-5 py-16">
          <div
            role="group"
            aria-label="Filter by category"
            className="mb-12 flex flex-wrap gap-2 border-b border-border pb-6"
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

          {list.length === 0 && (
            <p className="py-20 text-center font-mono text-sm text-muted-foreground">
              No systems logged in this category yet.
            </p>
          )}

          {featured.length > 0 && (
            <div className="mb-16 space-y-14">
              {featured.map((p) => (
                <Reveal key={p.id}>
                  <article className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center">
                    <Thumb p={p} big />
                    <div className="min-w-0">
                      <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
                        Featured / {p.category}
                      </p>
                      <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{p.title}</h2>
                      <p className="mt-4 leading-relaxed text-muted-foreground">{p.description}</p>
                      {p.highlight && (
                        <p className="mt-4 border-l-2 border-primary pl-3 text-xs leading-relaxed text-foreground/85">
                          {p.highlight}
                        </p>
                      )}
                      <Stack items={p.stack} />
                      <ProjectLinks p={p} />
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {rest.length > 0 && (
            <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.id}>
                  <Reveal>
                    <article className="min-w-0">
                      <Thumb p={p} />
                      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
                        {p.category}
                      </p>
                      <h2 className="mt-2 text-xl font-semibold tracking-tight">{p.title}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                      {p.highlight && (
                        <p className="mt-3 border-l-2 border-primary pl-3 text-xs leading-relaxed text-foreground/85">
                          {p.highlight}
                        </p>
                      )}
                      <Stack items={p.stack} />
                      <ProjectLinks p={p} />
                    </article>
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
