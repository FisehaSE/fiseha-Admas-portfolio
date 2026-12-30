/**
 * @typedef {{
 *   name: string,
 *   description: string,
 *   role: string,
 *   technologies: string[],
 *   links: { github?: string, demo?: string }
 * }} PortfolioProject
 */

/**
 * @typedef {{ name: string, value: string, context: string }} PortfolioMetric
 */

/**
 * @typedef {{
 *   lastUpdated: string,
 *   projects: PortfolioProject[],
 *   metrics: PortfolioMetric[]
 * }} PortfolioContent
 */

export const siteConfig = Object.freeze({
  name: "Fiseha Admas",
  title: "Fiseha Admas | Full-Stack Developer & Backend Specialist",
  description: "Full-stack developer working with backend APIs, web interfaces, and databases.",
  previewLine: "Backend APIs · Web interfaces · Databases",
  productionOrigin: "https://fiseha-admas-portfolio.com",
  role: "Full-Stack Developer",
});

/** @type {PortfolioContent} */
export const portfolioContent = Object.freeze({
  lastUpdated: "2026-12-29",
  projects: Object.freeze([
    Object.freeze({
      name: "fiseha-Admas-portfolio",
      description: "A personal portfolio site built with static HTML, CSS, and vanilla JavaScript.",
      role: "Portfolio website",
      technologies: Object.freeze(["HTML", "CSS", "JavaScript", "Node.js"]),
      links: Object.freeze({
        github: "https://github.com/FisehaSE/fiseha-Admas-portfolio",
      }),
    }),
  ]),
  metrics: Object.freeze([]),
});

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isHttpsUrl(value) {
  if (!isNonEmptyString(value)) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function validatePortfolioContent(content = portfolioContent) {
  const updatedDate = new Date(`${content?.lastUpdated}T00:00:00Z`);
  if (
    !content ||
    !/^\d{4}-\d{2}-\d{2}$/.test(content.lastUpdated) ||
    Number.isNaN(updatedDate.getTime()) ||
    updatedDate.toISOString().slice(0, 10) !== content.lastUpdated ||
    !Array.isArray(content.projects) ||
    !Array.isArray(content.metrics)
  ) {
    throw new Error("Portfolio content must include a valid lastUpdated date, projects, and metrics arrays.");
  }

  for (const project of content.projects) {
    if (
      !isNonEmptyString(project.name) ||
      !isNonEmptyString(project.description) ||
      !isNonEmptyString(project.role) ||
      !Array.isArray(project.technologies) ||
      project.technologies.length === 0 ||
      project.technologies.some((technology) => !isNonEmptyString(technology)) ||
      !project.links ||
      ![project.links.github, project.links.demo].some(isHttpsUrl) ||
      [project.links.github, project.links.demo].some((link) => link !== undefined && !isHttpsUrl(link))
    ) {
      throw new Error("Each project must include descriptive text, technologies, and valid HTTPS links.");
    }
  }

  for (const metric of content.metrics) {
    if (
      !isNonEmptyString(metric.name) ||
      !isNonEmptyString(metric.value) ||
      !isNonEmptyString(metric.context)
    ) {
      throw new Error("Each portfolio metric must include a name, value, and context.");
    }
  }

  return true;
}
