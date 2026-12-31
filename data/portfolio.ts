export const siteBasePath = "/fiseha-Admas-portfolio";
export const siteUrl = "https://fisehase.github.io/fiseha-Admas-portfolio/";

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
  focus: "AI integration · Cloud · System design · Supabase authentication",
  education: [
    {
      degree: "B.Sc. in Software Engineering",
      institution: "Debre Berhan University",
      startDate: "October 2019",
      endDate: "April 2023",
      gpa: "3.75 / 4.00",
    },
  ],
  skillCategories: [
    { name: "Frontend", items: ["HTML", "CSS", "TypeScript", "JavaScript", "React.js", "Next.js", "Tailwind CSS", "Responsive UI/UX"] },
    { name: "Backend", items: ["Python", "Node.js", "Express.js", "FastAPI", "RESTful APIs", "GraphQL", "Microservices", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Database optimization", "API Security", "JWT", "OAuth 2.0"] },
    { name: "Tools", items: ["AWS", "Docker", "Kubernetes", "CI/CD", "Git", "GitHub", "Linux", "System Design", "Scalable architecture", "LLM APIs", "RAG", "AI Agents", "AI-powered applications", "Intelligent automation", "Third-party integrations"] },
  ],
  primaryLinks: [
    { name: "GitHub", url: "https://github.com/FisehaSE" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/fiseha-admas-a67051458/" },
    { name: "Telegram", url: "https://t.me/Lexus2026LX" },
  ],
  email: "fisiha14@gmail.com",
  phones: ["+251914306598", "+251929786723"],
  images: {
    portrait: "/images/profile-512.webp",
    favicon: "/images/favicon.svg",
  },
} as const;
