import aideoPreview from "@/assets/projects/aideo-preview.png";
import edaPythonPreview from "@/assets/projects/eda-python-preview.png";
import machinequestPreview from "@/assets/projects/machinequest-preview.jpg";

export interface FeaturedProject {
  id: string;
  domain: string;
  title: string;
  description: string;
  highlights: string[];
  stack: string[];
  image: string;
  github: string;
  demo: string;
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: "PRJ-001",
    domain: "AI / Computer Vision",
    title: "AIdeo — AI-Powered Video Background Editor",
    description:
      "An AI-powered video editing application that allows users to modify video backgrounds while preserving the foreground subject — applying adjustable background blur or replacing backgrounds with white or custom images while preserving audio.",
    highlights: [
      "AI-based person segmentation to separate foreground subjects from backgrounds.",
      "Adjustable background blur intensity and custom image or white backdrop replacement.",
      "Interactive video preview and download with audio track preservation.",
    ],
    stack: ["Python", "Streamlit", "OpenCV", "MediaPipe", "NumPy", "FFmpeg", "Streamlit Cloud"],
    image: aideoPreview,
    github: "https://github.com/AlwinVJ/videoeditor",
    demo: "https://videoeditor-bg.streamlit.app/",
  },
  {
    id: "PRJ-002",
    domain: "Full Stack / AI Platform",
    title: "MachineQuest — AI & Data Science Blogging Platform",
    description:
      "A technical blogging platform dedicated to publishing and exploring content related to Artificial Intelligence, Machine Learning, Deep Learning, and Data Science, complete with category discovery, search, authentication, and management dashboards.",
    highlights: [
      "Category-based discovery and full-text search across AI & Data Science articles.",
      "User authentication, authorization, and editorial content management dashboards.",
    ],
    stack: ["Python", "Django", "SQLite", "JavaScript", "Bootstrap", "HTML5", "CSS3", "PythonAnywhere"],
    image: machinequestPreview,
    github: "https://github.com/AlwinVJ/machinequest",
    demo: "https://alwin1996.pythonanywhere.com/",
  },
  {
    id: "PRJ-003",
    domain: "Interactive Educational Platform",
    title: "EDA with Python — Interactive Data Science Learning Platform",
    description:
      "An interactive educational platform designed to teach Exploratory Data Analysis and Data Preprocessing through structured learning resources, datasets, visualizations, and practical projects.",
    highlights: [
      "Eddie — AI Learning Assistant: Integrated AI chatbot answering questions from website page content with contextual EDA explanations.",
      "Guided modules covering missing values, outliers, distributions, correlation, and feature engineering.",
    ],
    stack: ["TypeScript", "React", "TanStack Router", "TanStack Start", "Tailwind CSS", "Vite", "GitHub Pages"],
    image: edaPythonPreview,
    github: "https://github.com/AlwinVJ/eda-with-python",
    demo: "https://alwinvj.github.io/eda-with-python/",
  },
];
