import { ExternalLink, Github, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { BBox } from "./primitives";

export interface ProjectActionButtonsProps {
  id: string;
  github?: string | undefined;
  demo?: string | undefined;
  compact?: boolean | undefined;
  className?: string | undefined;
}

/** Shared Repository / Live Demo action bar placed beneath a project image card. */
export function ProjectActionButtons({
  id,
  github,
  demo,
  compact = false,
  className,
}: ProjectActionButtonsProps) {
  const buttonSizeClass = compact
    ? "gap-1.5 px-3 py-1.5 text-[11px]"
    : "gap-2 px-4 py-2 text-xs";
  const iconSizeClass = compact ? "size-3.5" : "size-4";

  return (
    <div
      data-project-actions={id}
      className={cn("flex flex-wrap items-center", compact ? "mt-4 gap-2.5" : "mt-5 gap-3", className)}
    >
      {github ? (
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "inline-flex items-center border border-border font-mono uppercase tracking-wider transition-colors hover:border-primary hover:text-primary",
            buttonSizeClass,
          )}
        >
          <Github className={iconSizeClass} /> Repository
        </a>
      ) : (
        <span
          className={cn(
            "inline-flex items-center border border-dashed border-border font-mono uppercase tracking-wider text-muted-foreground",
            buttonSizeClass,
          )}
          aria-disabled="true"
        >
          <Github className={iconSizeClass} /> Repo soon
        </span>
      )}
      {demo && (
        <a
          href={demo}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "inline-flex items-center bg-primary font-mono uppercase tracking-wider text-primary-foreground transition-transform hover:-translate-y-0.5",
            buttonSizeClass,
          )}
        >
          <ExternalLink className={iconSizeClass} /> Live Demo
        </a>
      )}
    </div>
  );
}

export interface ProjectImageCardProps {
  id: string;
  typeLabel: string;
  title: string;
  image: string;
  github?: string | undefined;
  demo?: string | undefined;
  showActions?: boolean | undefined;
  fillHeight?: boolean | undefined;
  placeholderText?: string | undefined;
  compact?: boolean | undefined;
  className?: string | undefined;
}

/** Shared project image card with consistent aspect framing, non-overlapping metadata, and action buttons. */
export function ProjectImageCard({
  id,
  typeLabel,
  title,
  image,
  github,
  demo,
  showActions = true,
  fillHeight = false,
  placeholderText = "[ Project Thumbnail ]",
  compact = false,
  className,
}: ProjectImageCardProps) {
  return (
    <div className={cn("min-w-0", fillHeight && "lg:relative lg:self-stretch", className)}>
      <div
        data-project-media={id}
        className={cn(
          "group/media relative flex min-w-0 flex-col overflow-hidden border border-primary/30 bg-[#060d14] shadow-[0_0_32px_-16px_rgba(53,221,235,0.22)] transition-colors duration-300 hover:border-primary/70",
          fillHeight && "lg:absolute lg:inset-0",
        )}
      >
      {/* Top-left project type strip inside the image card */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-primary/20 bg-[#07111a]/95 px-3 py-1.5">
        <span
          data-project-type={id}
          className="truncate bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-primary"
        >
          {typeLabel}
        </span>
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 bg-primary/50 transition-colors group-hover/media:bg-primary"
        />
      </div>

      {/* Main screenshot area utilizing container space cleanly without distortion or cropping */}
      <div
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden bg-[#060d14] p-2 sm:p-2.5",
          fillHeight && "lg:aspect-auto lg:min-h-0 lg:flex-1",
        )}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30" />
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="relative h-full w-full object-contain transition-transform duration-500 group-hover/media:scale-[1.02]"
          />
        ) : (
          <div className="relative flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageIcon className={cn("stroke-1", compact ? "size-7" : "size-10")} />
            <span className="font-mono text-xs uppercase tracking-widest">{placeholderText}</span>
          </div>
        )}
        <BBox className="pointer-events-none absolute inset-1.5 opacity-55 transition-all duration-500 group-hover/media:inset-1 group-hover/media:opacity-100" />
        <div
          aria-hidden="true"
          className="scanline pointer-events-none absolute inset-x-0 top-0 h-10 opacity-0 transition-opacity duration-300 group-hover/media:opacity-75"
        />
      </div>

      {/* Bottom-right project number strip inside the image card */}
      <div className="flex shrink-0 items-center justify-end border-t border-primary/20 bg-[#050c12]/95 px-3 py-1.5">
        <span
          data-project-number={id}
          className="font-mono text-[10px] font-medium uppercase tracking-wider text-primary/90"
        >
          {id}
        </span>
      </div>
    </div>

      {showActions && (
        <ProjectActionButtons id={id} github={github} demo={demo} compact={compact} />
      )}
    </div>
  );
}
