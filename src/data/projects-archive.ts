import aideoPreview from "@/assets/projects/aideo-preview.png";
import edaPythonPreview from "@/assets/projects/eda-python-preview.png";
import machinequestPreview from "@/assets/projects/machinequest-preview.jpg";
import mentalHealthScorePreview from "@/assets/projects/mental-health-score-preview.png"
import creditRiskAssessPreview from "@/assets/projects/credit-risk-assessment-preview.png"

export const PROJECT_CATEGORIES = [
  "Computer Vision",
  "Full Stack / AI Platform",
  "Interactive Educational Platform",
  "Machine Learning",
  "Deep Learning",
  "Robotics",
  "AI Systems",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type ArchiveProject = {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  highlight?: string;
  stack: string[];
  image: string;
  github: string;
  /** Leave empty when there is no live demo. */
  demo: string;
  hideTelemetryOverlay?: boolean;
};

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: "PRJ-001",
    title: "AIdeo — AI-Powered Video Background Editor",
    category: "Computer Vision",
    description:
      "An AI-powered video editing application using AI person segmentation to separate foreground subjects, apply adjustable background blur, or swap backgrounds with white or custom images while preserving audio.",
    stack: ["Python", "Streamlit", "OpenCV", "MediaPipe", "NumPy", "FFmpeg", "Streamlit Cloud"],
    image: aideoPreview,
    github: "https://github.com/AlwinVJ/videoeditor",
    demo: "https://videoeditor-bg.streamlit.app/",
  },
  {
    id: "PRJ-002",
    title: "MachineQuest — AI & Data Science Blogging Platform",
    category: "Full Stack / AI Platform",
    description:
      "A technical blogging platform dedicated to publishing and exploring Artificial Intelligence, Machine Learning, Deep Learning, and Data Science articles with category filtering, search, authentication, and management dashboards.",
    stack: ["Python", "Django", "SQLite", "JavaScript", "Bootstrap", "HTML5", "CSS3", "PythonAnywhere"],
    image: machinequestPreview,
    github: "https://github.com/AlwinVJ/machinequest",
    demo: "https://alwin1996.pythonanywhere.com/",
  },
  {
    id: "PRJ-003",
    title: "EDA with Python — Interactive Data Science Learning Platform",
    category: "Interactive Educational Platform",
    description:
      "An interactive educational platform teaching Exploratory Data Analysis and Data Preprocessing across missing values, outliers, distributions, correlation, and feature engineering through structured guides and visualizations.",
    highlight:
      "Eddie — AI Learning Assistant: Context-aware answers and explanations grounded in each page's EDA content.",
    stack: ["TypeScript", "React", "TanStack Router", "TanStack Start", "Tailwind CSS", "Vite", "GitHub Pages"],
    image: edaPythonPreview,
    github: "https://github.com/AlwinVJ/eda-with-python",
    demo: "https://alwinvj.github.io/eda-with-python/",
  },
  {
    id: "PRJ-004",
    title: "Mental Health Signal Predictor",
    category: "Machine Learning",
    description:
      "A machine learning application that predicts student mental health scores (0–10) using lifestyle, digital usage, academic, and stress-related factors.",
    highlight:
      "Real-time mental health score predictions through a web interface.",
    stack: ["Python", "Scikit-learn", "Pandas", "FastAPI", "JavaScript", "React", "CSS", "Vite", "Render",],
    image: mentalHealthScorePreview,
    github: "https://github.com/AlwinVJ/Mental-Health-Score.git",
    demo: "https://mental-health-score-mbgd.onrender.com/",
  },
  {
    id: "PRJ-005",
    title: "CredWise",
    category: "Machine Learning",
    description:
      "A production-ready, full-stack Machine Learning application for consumer credit risk assessment.",
    highlight:
      "Real-time credit risk assessment through a web interface.",
    stack: ["Python", "Scikit-learn", "Pandas", "FastAPI", "JavaScript", "React", "CSS", "Vite", "Render",],
    image: creditRiskAssessPreview,
    github: "https://github.com/AlwinVJ/Credit-Risk-Assessment.git",
    demo: "https://credit-risk-assessment-5cnu.onrender.com/",
  },
];
