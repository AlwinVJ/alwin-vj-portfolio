import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

export const RESUME_PATH = `${import.meta.env.BASE_URL}assets/Alwin_VJ_Resume.pdf`;
export const RESUME_FILENAME = "Alwin_VJ_Resume.pdf";

/** Downloads public/assets/Alwin_VJ_Resume.pdf; falls back to a notice if unavailable. */
export function ResumeButton({ className }: { className?: string | undefined }) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(RESUME_PATH, { method: "HEAD" })
      .then((r) => {
        if (active) {
          setAvailable(r.ok && (r.headers.get("content-type") ?? "").includes("pdf"));
        }
      })
      .catch(() => {
        if (active) setAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <a
      href={RESUME_PATH}
      download={RESUME_FILENAME}
      onClick={(e) => {
        if (available) return;
        e.preventDefault();
        setNotice(true);
        window.setTimeout(() => setNotice(false), 2500);
      }}
      title={available === false ? "Resume not uploaded yet" : "Download resume (PDF)"}
      className={cn(
        "group relative inline-flex shrink-0 clip-chamfer-sm bg-primary/65 p-px transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:drop-shadow-[0_0_12px_rgba(53,221,235,0.4)]",
        className,
      )}
    >
      <span className="inline-flex w-full items-center justify-center gap-2 clip-chamfer-sm bg-[#091c28] px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary transition-colors group-hover:bg-primary group-hover:text-[#051018]">
        <Download className="size-3.5 shrink-0 transition-transform group-hover:translate-y-0.5" />
        <span aria-live="polite" className="whitespace-nowrap">
          {notice ? "Coming soon" : "Download Resume"}
        </span>
      </span>
    </a>
  );
}
