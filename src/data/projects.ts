import aideoPreview from "@/assets/projects/aideo-preview.png";
import resumeanalyzerPreview from "@/assets/projects/resume-analyzer-preview.png";
import machinequestPreview from "@/assets/projects/machinequest-preview.png";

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
    domain: "Full Stack / AI Platform",
    title: "Resume Analyzer - ATS & Candidate Intelligence",
    description:
      "An AI-powered recruitment platform that screens resumes against job descriptions using semantic search, hybrid retrieval, and AI-driven candidate insights.",
    highlights:  [
        "AI-powered resume screening with intelligent candidate ranking based on job description relevance.",
        "Automated skill extraction and experience analysis to identify candidate strengths and skill gaps.",
        "Semantic search powered by embeddings and hybrid retrieval for accurate candidate matching."
      ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Python", "FastAPI", "Scikit-learn", "PyTorch", "Sentence Transformers", "FAISS", "Groq API", "Docker", "Vercel", "Render", "Cloudflare R2", "Git", "GitHub"],
    image: resumeanalyzerPreview,
    github: "https://github.com/AlwinVJ/resume_analyzer.git",
    demo: "https://resume-analyzer-ten-smoky.vercel.app/",
  },
];
