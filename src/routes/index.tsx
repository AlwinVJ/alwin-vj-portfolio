import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/portfolio/Contact";
import { Hero } from "@/components/portfolio/Hero";
import { Nav } from "@/components/portfolio/Nav";
import { Projects } from "@/components/portfolio/Projects";
import { Skills } from "@/components/portfolio/Skills";
import { Timeline } from "@/components/portfolio/Timeline";
import { EDUCATION_ENTRIES } from "@/data/education";
import { EXPERIENCE_ENTRIES } from "@/data/experience";
import { PROFILE } from "@/data/profile";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  useEffect(() => {
    document.title = `${PROFILE.name} — ${PROFILE.title}`;
  }, []);

  return (
    <>
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Skills />
        <Projects />
        <Timeline
          id="education"
          index="03"
          code="ACADEMIC_TRACE"
          heading="Education"
          note="Academic foundations across data science, artificial intelligence, and software systems."
          entries={EDUCATION_ENTRIES}
          pointsLabel="achievements & coursework"
        />
        <Timeline
          id="experience"
          index="04"
          code="ENGINEERING_LOG"
          heading="Experience"
          note="Professional log entries, most recent first."
          entries={EXPERIENCE_ENTRIES}
          pointsLabel="responsibilities & contributions"
        />
        <Contact />
      </main>
    </>
  );
}
