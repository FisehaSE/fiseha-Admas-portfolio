export const siteBasePath = "/fiseha-Admas-portfolio";
export const siteUrl = "https://fisehase.github.io/fiseha-Admas-portfolio/";

export type PortfolioProject = {
  title: string;
  summary: string;
  problem: string;
  solution: string;
  result: string;
  technologies: string[];
  github: string;
  demo?: string;
  screenshot?: { src: string; alt: string; width: number; height: number };
};

export type PortfolioExperience = {
  role: string;
  organization: string;
  dates: string;
  achievements: string[];
};

export const portfolio = {
  name: "Fiseha Admas",
  role: "Full-Stack Developer / Backend Specialist",
  title: "Fiseha Admas | Full-Stack Developer & Backend Specialist",
  description: "Full-stack developer in Addis Ababa building backend APIs, database-backed applications, and web interfaces.",
  location: "Addis Ababa, Ethiopia",
  bio: [
    "I build backend APIs, database-backed applications, and clear web interfaces.",
    "I’m looking for backend and full-stack opportunities where I can build reliable products and keep growing with a team.",
    "My current focus is AI integration, cloud infrastructure, and system design.",
  ],
  heroSummary: "I design reliable APIs, scalable systems, and thoughtful web experiences.",
  availability: {
    status: "Available for work",
    workTypes: ["Backend", "Full-stack", "AI"],
    preference: "[TODO: onsite, hybrid, or remote preference]",
  },
  focus: "AI integration · Cloud · System design",
  tagline: "Backend APIs · Web interfaces · Databases",
  skills: [
    { name: "Strong", items: ["[TODO: add skills you can confidently demonstrate]"] },
    { name: "Working knowledge", items: ["[TODO: add skills you use with some guidance]"] },
    { name: "Learning", items: ["[TODO: add skills you are currently learning]"] },
    { name: "Soft skills", items: ["Communication", "Problem solving", "Teamwork", "Ownership", "Documentation"] },
  ],
  skillCategories: [
    { name: "Frontend", items: ["HTML", "CSS", "TypeScript", "JavaScript", "React.js", "Next.js", "Tailwind CSS", "Responsive UI/UX"] },
    { name: "Backend", items: ["Python", "Node.js", "Express.js", "FastAPI", "RESTful APIs", "GraphQL", "Microservices", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Database optimization", "API Security", "JWT", "OAuth 2.0"] },
    { name: "Tools", items: ["AWS", "Docker", "Kubernetes", "CI/CD", "Git", "GitHub", "Linux", "System Design", "Scalable architecture", "LLM APIs", "RAG", "AI Agents", "AI-powered applications", "Intelligent automation", "Third-party integrations"] },
  ],
  projects: [
    {
      title: "Fiseha Admas portfolio",
      summary: "A responsive portfolio for my background, skills, selected work, and contact details.",
      problem: "Bring my professional profile and contact information into one place.",
      solution: "Built a themed, responsive site with Next.js and a static GitHub Pages export.",
      result: "Published as a fast, shareable portfolio site.",
      technologies: ["Next.js", "React", "TypeScript", "CSS", "GitHub Pages"],
      github: "https://github.com/FisehaSE/fiseha-Admas-portfolio",
      demo: "https://fisehase.github.io/fiseha-Admas-portfolio/",
    },
    {
      title: "[TODO: REST API project name]",
      summary: "[TODO: one-line summary of the API and who it helps]",
      problem: "[TODO: problem this API addresses]",
      solution: "[TODO: what you built with PostgreSQL and JWT authentication]",
      result: "[TODO: measurable or observable outcome]",
      technologies: ["REST API", "PostgreSQL", "JWT", "[TODO: other technologies]"],
      github: "[TODO: REST API GitHub URL]",
      demo: "[TODO: REST API live demo URL, or remove this field]",
    },
    {
      title: "[TODO: full-stack app project name]",
      summary: "[TODO: one-line summary of the app and who it helps]",
      problem: "[TODO: problem this app addresses]",
      solution: "[TODO: what you built with React or Next.js]",
      result: "[TODO: measurable or observable outcome]",
      technologies: ["React", "Next.js", "[TODO: other technologies]"],
      github: "[TODO: full-stack app GitHub URL]",
      demo: "[TODO: full-stack app live demo URL, or remove this field]",
    },
    {
      title: "[TODO: AI or RAG demo project name]",
      summary: "[TODO: one-line summary of the AI demo and who it helps]",
      problem: "[TODO: problem this demo addresses]",
      solution: "[TODO: what you built with RAG or an LLM API]",
      result: "[TODO: measurable or observable outcome]",
      technologies: ["[TODO: LLM API or model]", "[TODO: RAG or vector store]"],
      github: "[TODO: AI demo GitHub URL]",
      demo: "[TODO: AI demo live demo URL, or remove this field]",
    },
  ] as PortfolioProject[],
  experience: [
    {
      role: "[TODO: internship role]",
      organization: "[TODO: internship organization]",
      dates: "[TODO: internship dates]",
      achievements: ["[TODO: internship achievement]", "[TODO: internship achievement]"],
    },
    {
      role: "[TODO: freelance role]",
      organization: "[TODO: client or freelance work label]",
      dates: "[TODO: freelance dates]",
      achievements: ["[TODO: freelance achievement]", "[TODO: freelance achievement]"],
    },
    {
      role: "[TODO: open-source or hackathon role]",
      organization: "[TODO: project, event, or community]",
      dates: "[TODO: open-source or hackathon dates]",
      achievements: ["[TODO: contribution or achievement]", "[TODO: contribution or achievement]"],
    },
  ] as PortfolioExperience[],
  education: [
    {
      degree: "B.Sc. in Software Engineering",
      institution: "Debre Berhan University",
      startDate: "October 2019",
      endDate: "April 2023",
      gpa: "3.75 / 4.00",
    },
  ],
  primaryLinks: [
    { name: "GitHub", url: "https://github.com/FisehaSE" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/fiseha-admas-a67051458/" },
  ],
  moreLinks: [
    { name: "Hugging Face", url: "https://huggingface.co/tensor-stack" },
    { name: "Kaggle", url: "https://www.kaggle.com/fisehaadmas" },
    { name: "Stack Overflow", url: "https://stackoverflow.com/users/21697437/fiseha-admas" },
    { name: "TryHackMe", url: "https://tryhackme.com/p/fisiha" },
    { name: "X (Twitter)", url: "https://x.com/FFirdie94550" },
    { name: "Telegram", url: "https://t.me/Lexus2026LX" },
  ],
  email: "[TODO: contact email address]",
  images: {
    portrait: "/images/profile-512.webp",
    portraitSmall: "/images/profile-256.webp",
    locationFlag: "/images/ethiopia.png",
    favicon: "/images/favicon.svg",
  },
} as const;
