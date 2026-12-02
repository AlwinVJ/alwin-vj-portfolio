export interface SkillCategoryItem {
  code: string;
  title: string;
  iconKey:
    | "languages"
    | "aiml"
    | "llm"
    | "agentic"
    | "frameworks"
    | "cloud"
    | "data"
    | "webmobile"
    | "mlops"
    | "systems"
    | "core"
    | "architecture";
  skills: string[];
}

export const SKILL_CATEGORIES: SkillCategoryItem[] = [
  {
    code: "MOD-01",
    title: "Languages",
    iconKey: "languages",
    skills: ["Python", "SQL", "JavaScript", "TypeScript", "HTML", "CSS"],
  },
  {
    code: "MOD-02",
    title: "AI / Machine Learning",
    iconKey: "aiml",
    skills: [
      "Scikit-learn",
      "TensorFlow",
      "PyTorch",
      "XGBoost",
      "OpenCV",
      "NLP",
      "Computer Vision",
    ],
  },
  {
    code: "MOD-03",
    title: "LLM Ecosystem",
    iconKey: "llm",
    skills: [
      "OpenAI",
      "Groq",
      "Mistral",
      "Llama",
      "LangChain",
      "LangGraph",
      "RAG",
      "ChromaDB",
      "Ollama",
    ],
  },
  {
    code: "MOD-04",
    title: "Agentic AI & Tools",
    iconKey: "agentic",
    skills: ["LangChain", "AutoGen", "CrewAI", "ReAct", "Function Calling", "Tool Use"],
  },
  {
    code: "MOD-05",
    title: "Frameworks",
    iconKey: "frameworks",
    skills: [
      "React",
      "Vite",
      "Tailwind CSS",
      "Flutter",
      "FastAPI",
      "Django",
      "Flask",
      "Streamlit",
    ],
  },
  {
    code: "MOD-06",
    title: "Cloud & Deployment",
    iconKey: "cloud",
    skills: [
      "Git",
      "Docker",
      "Linux",
      "Firebase",
      "Render",
      "Vercel",
      "AWS basics",
      "CI/CD basics",
    ],
  },
  {
    code: "MOD-07",
    title: "Data Analysis & Visualization",
    iconKey: "data",
    skills: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "Plotly", "Jupyter"],
  },
  {
    code: "MOD-08",
    title: "Web & Mobile Development",
    iconKey: "webmobile",
    skills: ["React", "React Native", "Flutter", "Django", "FastAPI", "REST APIs"],
  },
  {
    code: "MOD-09",
    title: "MLOps & Data Engineering",
    iconKey: "mlops",
    skills: ["PostgreSQL", "SQLite", "Alembic", "ETL", "Data Pipelines"],
  },
  {
    code: "MOD-10",
    title: "Systems & Tools",
    iconKey: "systems",
    skills: ["VS Code", "GitHub", "Postman", "Jupyter", "Conda", "Linux"],
  },
  {
    code: "MOD-11",
    title: "Core Concepts",
    iconKey: "core",
    skills: [
      "Machine Learning",
      "Deep Learning",
      "Statistics",
      "Probability",
      "Data Structures",
      "System Design",
    ],
  },
  {
    code: "MOD-12",
    title: "AI Systems & Architecture",
    iconKey: "architecture",
    skills: [
      "System Design (HLD & LLD)",
      "Retrieval-Augmented Generation (RAG)",
      "Agentic AI & Multi-Agent Systems",
      "Model Serving & Inference Architecture",
      "Multimodal AI Architecture (Vision-Language Models)",
      "Distributed Systems & Scalable AI Pipelines",
    ],
  },
];
