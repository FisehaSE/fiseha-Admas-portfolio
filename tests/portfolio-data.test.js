import test from "node:test";
import assert from "node:assert/strict";
import { portfolioContent, siteConfig, validatePortfolioContent } from "../src/domain/portfolio-data.js";

test("portfolio data includes the verified portfolio project and configured production origin", () => {
  assert.equal(validatePortfolioContent(), true);
  assert.match(portfolioContent.lastUpdated, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(portfolioContent.projects.length, 1);
  assert.equal(portfolioContent.projects[0].name, "fiseha-Admas-portfolio");
  assert.equal(portfolioContent.projects[0].links.github, "https://github.com/FisehaSE/fiseha-Admas-portfolio");
  assert.deepEqual(portfolioContent.metrics, []);
  assert.match(siteConfig.productionOrigin, /^https:\/\/[^/]+$/);
});

test("portfolio data rejects projects without a verified HTTPS link", () => {
  assert.throws(
    () => validatePortfolioContent({
      lastUpdated: "2026-12-28",
      projects: [{
        name: "Example project",
        description: "Description",
        role: "Role",
        technologies: ["JavaScript"],
        links: {},
      }],
      metrics: [],
    }),
    /valid HTTPS links/,
  );
});

test("portfolio metrics require context", () => {
  assert.throws(
    () => validatePortfolioContent({
      lastUpdated: "2026-12-28",
      projects: [],
      metrics: [{ name: "Metric", value: "Value", context: "" }],
    }),
    /name, value, and context/,
  );
});
