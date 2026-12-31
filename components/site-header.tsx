import Image from "next/image";
import { portfolio, siteBasePath, siteUrl } from "@/data/portfolio";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <aside className="profile-sidebar" aria-label="Profile and contact information">
      <header className="sidebar-profile">
        <div className="profile-brand">
          <Image
            src={`${siteBasePath}${portfolio.images.portraitSmall}`}
            alt={`Portrait of ${portfolio.name}`}
            width={128}
            height={128}
            unoptimized
            className="header-profile-image"
          />
          <div className="profile-social-links" role="group" aria-label="Social profiles">
            <a className="profile-social-link" href={portfolio.primaryLinks[0].url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.303-5.467-1.334-5.467-5.93 0-1.31.468-2.381 1.236-3.221-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 0 1 6.008 0c2.291-1.552 3.297-1.23 3.297-1.23.655 1.653.243 2.873.12 3.176.77.84 1.235 1.912 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.814 1.102.814 2.222v3.293c0 .319.216.694.825.576C20.565 22.092 24 17.597 24 12.297c0-6.627-5.373-12-12-12" /></svg>
            </a>
            <a className="profile-social-link" href={portfolio.primaryLinks[1].url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1-.004-4.124 2.062 2.062 0 0 1 .004 4.124zM3.56 9h3.554v11.452H3.56zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.226.792 24 1.771 24h20.451C23.2 24 24 23.226 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
            </a>
          </div>
          <a className="profile-title-link" href={`${siteUrl}#top`}>Full-Stack Developer / Backend Specialist</a>
          <h1 className="profile-brand-name">{portfolio.name}</h1>
        </div>
        <div className="sidebar-availability">
          <span className="status-dot" aria-hidden="true" />
          <span>{portfolio.availability.status}</span>
        </div>
        <p className="sidebar-work-types">{portfolio.availability.workTypes.join(" · ")}</p>
      </header>

      <section className="sidebar-section sidebar-about" id="about" aria-labelledby="sidebar-about-heading">
        <h2 id="sidebar-about-heading">About</h2>
        {portfolio.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className="sidebar-focus"><strong>Current focus:</strong> {portfolio.focus}</p>
        <div className="sidebar-education">
          <h3>Education</h3>
          <p>{portfolio.education[0].degree}</p>
          <p>{portfolio.education[0].institution}</p>
          <p>{portfolio.education[0].startDate} — {portfolio.education[0].endDate}</p>
          <p>GPA {portfolio.education[0].gpa}</p>
        </div>
      </section>

      <section className="sidebar-section sidebar-contact" aria-labelledby="sidebar-contact-heading">
        <h2 id="sidebar-contact-heading">Contact</h2>
        <ul>
          <li>
            {portfolio.email.startsWith("[TODO:")
              ? <span className="sidebar-contact-placeholder"><span aria-hidden="true">@</span>Email: {portfolio.email}</span>
              : <a href={`mailto:${portfolio.email}`} aria-label={`Email ${portfolio.name}`}><span aria-hidden="true">@</span>Email</a>}
          </li>
          {portfolio.primaryLinks.map((link) => (
            <li key={link.name}>
              <a href={link.url} target="_blank" rel="noreferrer" aria-label={`${link.name} profile (opens in a new tab)`}>
                <span aria-hidden="true">{link.name === "LinkedIn" ? "in" : "GH"}</span>{link.name}
              </a>
            </li>
          ))}
          <li><span className="sidebar-location"><span aria-hidden="true">⌖</span>{portfolio.location}</span></li>
        </ul>
        <details className="more-links"><summary>More links</summary><ul>{portfolio.moreLinks.map((link) => <li key={link.name}><a href={link.url} target="_blank" rel="noreferrer">{link.name}</a></li>)}</ul></details>
      </section>

      <section className="sidebar-section sidebar-skills" id="skills" aria-labelledby="sidebar-skills-heading">
        <h2 id="sidebar-skills-heading">Skills</h2>
        {portfolio.skillCategories.map((group) => (
          <div className="sidebar-skill-group" key={group.name}>
            <h3>{group.name}</h3>
            <ul className="skill-tags">{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
          </div>
        ))}
        <details className="sidebar-depth">
          <summary>Skill depth and soft skills</summary>
          {portfolio.skills.map((group) => (
            <div className="sidebar-skill-group" key={group.name}>
              <h3>{group.name}</h3>
              <ul className="skill-tags">{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
            </div>
          ))}
        </details>
      </section>

      <div className="sidebar-theme"><ThemeToggle /></div>
    </aside>
  );
}
