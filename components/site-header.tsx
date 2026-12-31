import Image from "next/image";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <aside className="profile-sidebar" aria-label="Profile and contact information">
      <header className="sidebar-profile">
        <a className="profile-brand" href="#top" aria-label={`${portfolio.name}, home`}>
          <Image
            src={`${siteBasePath}${portfolio.images.portraitSmall}`}
            alt={`Portrait of ${portfolio.name}`}
            width={128}
            height={128}
            unoptimized
            className="header-profile-image"
          />
          <span className="profile-brand-name">{portfolio.name}</span>
          <span className="profile-brand-role">{portfolio.role}</span>
        </a>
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
