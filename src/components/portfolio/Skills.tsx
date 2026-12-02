import {
  Bot,
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { SKILL_CATEGORIES, type SkillCategoryItem } from "@/data/skills";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeader } from "./primitives";

const ICON_MAP: Record<SkillCategoryItem["iconKey"], LucideIcon> = {
  languages: Code2,
  aiml: Brain,
  llm: Sparkles,
  agentic: Bot,
  frameworks: Wrench,
  cloud: Cloud,
  data: Database,
  webmobile: Smartphone,
  mlops: Workflow,
  systems: Terminal,
  core: Cpu,
};

export function Skills() {
  return (
    <section id="skills" className="relative border-b border-border py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          index="01"
          code="CAPABILITY_MATRIX"
          title="Skills"
          note="Eleven capability modules. Each module lists its tools as tags — no invented proficiency bars."
        />
        <div className="grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.map(({ code, title, iconKey, skills }, index) => {
            const Icon = ICON_MAP[iconKey];
            const isLast = index === SKILL_CATEGORIES.length - 1;
            return (
              <Reveal
                key={code}
                className={cn(
                  "group relative border-b border-r border-border p-6 transition-colors hover:bg-card",
                  isLast && "sm:col-span-2",
                )}
              >
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <span>{code}</span>
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="size-1 bg-primary/40 group-hover:bg-primary" />
                    ))}
                  </span>
                </div>
                <Icon className="mt-8 size-7 stroke-[1.25] text-primary" />
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <ul className="mt-5 flex min-h-16 flex-wrap content-start gap-2">
                  {skills.map((skill) => (
                    <li key={skill} className="border border-border px-2 py-1 font-mono text-xs">
                      {skill}
                    </li>
                  ))}
                </ul>
                <span className="absolute bottom-0 left-0 h-px w-0 bg-primary transition-all duration-500 group-hover:w-full" />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
