export type PortfolioProject = {
  name: string;
  description: string;
  role: string;
  technologies: string[];
  links: { github?: string; demo?: string };
};

export type PortfolioExperience = {
  role: string;
  organization: string;
  startDate?: string;
  endDate?: string;
  description: string;
};

export const siteBasePath = "/fiseha-Admas-portfolio";

export const portfolio = {
  name: "Fiseha Admas",
  role: "Full-Stack Developer",
  title: "Fiseha Admas | Full-Stack Developer & Backend Specialist",
  previousPortfolioUrl: "https://fiseha-admas-portfolio.com",
  location: "Addis Ababa, Ethiopia",
  bio: [
    "I’m a full-stack developer working with backend APIs, web interfaces, and databases.",
    "My toolkit includes JavaScript, TypeScript, Python, React, Node.js, and PostgreSQL.",
  ],
  heroSummary: "I design reliable APIs, scalable systems, and thoughtful web experiences.",
  availability: {
    status: "Available for work",
    workTypes: ["Backend", "Full-stack", "AI"],
  },
  focus: "Areas of interest: AI integration, cloud infrastructure, and system design.",
  tagline: "Backend APIs · Web interfaces · Databases",
  skills: [
    {
      name: "Frontend",
      items: ["HTML", "CSS", "TypeScript", "JavaScript", "React.js", "Next.js", "Tailwind CSS", "Responsive UI/UX"],
    },
    {
      name: "Backend",
      items: [
        "Python", "Node.js", "Express.js", "FastAPI", "RESTful APIs", "GraphQL", "Microservices",
        "PostgreSQL", "MySQL", "MongoDB", "Redis", "Database optimization", "API Security", "JWT", "OAuth 2.0",
      ],
    },
    {
      name: "Tools",
      items: [
        "AWS", "Docker", "Kubernetes", "CI/CD", "Git", "GitHub", "Linux", "System Design",
        "Scalable architecture", "LLM APIs", "RAG", "AI Agents", "AI-powered applications",
        "Intelligent automation", "Third-party integrations",
      ],
    },
    { name: "Soft Skills", items: ["Full-stack developer"] },
  ],
  projects: [
    {
      name: "fiseha-Admas-portfolio",
      description: "A personal portfolio site built with static HTML, CSS, and vanilla JavaScript.",
      role: "Portfolio website",
      technologies: ["HTML", "CSS", "JavaScript", "Node.js"],
      links: { github: "https://github.com/FisehaSE/fiseha-Admas-portfolio" },
    },
  ] satisfies PortfolioProject[],
  experience: [] as PortfolioExperience[],
  education: [
    {
      degree: "B.Sc. in Software Engineering",
      qualification: "Bachelor of Science in Software Engineering",
      institution: "Debre Berhan University",
      startDate: "October 2019",
      endDate: "April 2023",
      gpa: "3.75 / 4.00",
    },
  ],
  links: [
    { name: "GitHub", url: "https://github.com/FisehaSE" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/fiseha-admas-a67051458/" },
    { name: "Hugging Face", url: "https://huggingface.co/tensor-stack" },
    { name: "Kaggle", url: "https://www.kaggle.com/fisehaadmas" },
    { name: "Stack Overflow", url: "https://stackoverflow.com/users/21697437/fiseha-admas" },
    { name: "TryHackMe", url: "https://tryhackme.com/p/fisiha" },
    { name: "X (Twitter)", url: "https://x.com/FFirdie94550" },
    { name: "Telegram", url: "https://t.me/Lexus2026LX" },
  ],
  images: {
    portrait: "/images/profile-512.webp",
    portraitSource: "/images/profile-new.png",
    portraitSmall: "/images/profile-256.webp",
    locationFlag: "/images/ethiopia.png",
    favicon: "/images/favicon.svg",
  },
  cv: null as string | null,
  email: null as string | null,
} as const;
