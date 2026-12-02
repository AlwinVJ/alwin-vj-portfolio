export interface TimelineEntry {
  tag: string;
  title: string;
  org: string;
  period: string;
  points: string[];
}

export const EDUCATION_ENTRIES: TimelineEntry[] = [
  {
    tag: "EDU-01",
    title: "BS in Data Science & its Applications",
    org: "Indian Institute of Technology, Madras",
    period: "Jan 2024 – Present",
    points: [
      "Specializing in Machine Learning, Deep Learning, Generative AI and Agentic AI Systems.",
    ],
  },
  {
    tag: "EDU-02",
    title: "Diploma in Mobile Application Development",
    org: "National Council of Technology and Training, Delhi",
    period: "May 2021 – Apr 2022",
    points: ["Cross Platform Application Development using Dart and Flutter Framework."],
  },
];
