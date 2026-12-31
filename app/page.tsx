import Image from "next/image";
import { portfolio, siteBasePath, siteUrl } from "@/data/portfolio";
import { ContactForm } from "@/components/contact-form";
import { ProfileSocialLinks, SiteHeader } from "@/components/site-header";
import { Reveal } from "@/components/reveal";
import { ArrowIcon } from "@/components/arrow-icon";

const assetPath = (path: string) => `${siteBasePath}${path}`;
const isWebUrl = (url: string) => url.startsWith("https://") || url.startsWith("http://");

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-shell">
        <SiteHeader />

        <main className="site-main" id="main-content" tabIndex={-1}>
          <section className="hero-grid" id="top" aria-labelledby="hero-title">
            <Reveal className="hero-profile-card bento-card">
              <div className="profile-visual">
                <Image src={assetPath(portfolio.images.portrait)} alt={`Portrait of ${portfolio.name}`} width={512} height={512} priority unoptimized className="profile-portrait" />
                <ProfileSocialLinks />
                <a className="profile-title-link" href={`${siteUrl}#top`}>{portfolio.role}</a>
              </div>
              <div className="hero-copy">
                <span className="profile-status"><span className="status-dot" aria-hidden="true" />{portfolio.availability.status}</span>
                <h1 id="hero-title">{portfolio.name}<span className="hero-period">.</span></h1>
                <p className="hero-intro">{portfolio.heroSummary}</p>
                <div className="profile-details">
                  <span><span className="detail-symbol" aria-hidden="true">⌖</span>{portfolio.location}</span>
                  <span><span className="detail-symbol" aria-hidden="true">@</span>{portfolio.email}</span>
                </div>
                <p className="hero-work-types">{portfolio.availability.workTypes.join(" · ")} · {portfolio.availability.preference}</p>
                <div className="hero-actions">
                  <a className="button button-primary" href="#projects">Explore projects <ArrowIcon direction="right" /></a>
                  <a className="button button-secondary" href="#contact">Contact <ArrowIcon direction="right" /></a>
                  <span className="cv-link cv-link-placeholder">CV: [TODO: add PDF]</span>
                </div>
              </div>
            </Reveal>
          </section>

          <section className="content-section about-section" id="about" aria-labelledby="about-heading">
            <div className="section-heading"><span className="eyebrow">01 / ABOUT</span><h2 id="about-heading">Curious by nature.<br /><span>Developer by practice.</span></h2></div>
            <div className="about-card bento-card">
              <span className="card-label">A LITTLE ABOUT ME</span>
              {portfolio.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <div className="focus-note"><span className="card-label">CURRENT FOCUS</span><p>{portfolio.focus}</p></div>
            </div>
          </section>

          <section className="content-section education-section" id="education" aria-labelledby="education-heading">
            <div className="section-heading"><span className="eyebrow">02 / EDUCATION</span><h2 id="education-heading">Learning <span>by doing.</span></h2></div>
            <div className="education-grid">
              {portfolio.education.map((education) => <Reveal className="bento-card education-card" key={education.institution}>
                <span className="card-label">EDUCATION</span>
                <span className="education-mark" aria-hidden="true">✳</span>
                <h3>{education.degree}</h3>
                <p>{education.institution}</p>
                <div className="education-meta"><span>{education.startDate} — {education.endDate}</span><strong>GPA {education.gpa}</strong></div>
              </Reveal>)}
            </div>
          </section>

          <section className="content-section skills-section" id="skills" aria-labelledby="skills-heading">
            <div className="section-heading section-heading-row"><div><span className="eyebrow">03 / TOOLKIT</span><h2 id="skills-heading">Tools for <span>the work.</span></h2></div><p>Skills grouped by area, with current confidence and learning focus.</p></div>
            <div className="skills-grid">
              {portfolio.skillCategories.map((group, index) => <Reveal className={`bento-card skill-card skill-card-${index + 1}`} key={group.name} delay={index * 0.05}>
                <div className="skill-card-heading"><span className="card-label">{String(index + 1).padStart(2, "0")} / {group.name.toUpperCase()}</span><span className="skill-count">{String(group.items.length).padStart(2, "0")}</span></div>
                <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
              </Reveal>)}
            </div>
            <details className="skill-depth">
              <summary>Skill depth and soft skills</summary>
              <div className="skills-grid">
                {portfolio.skills.map((group) => <div className="bento-card skill-card" key={group.name}>
                  <span className="card-label">{group.name.toUpperCase()}</span>
                  <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                </div>)}
              </div>
            </details>
          </section>

          <section className="content-section interests-section" id="interests" aria-labelledby="interests-heading">
            <div className="section-heading"><span className="eyebrow">04 / INTERESTS</span><h2 id="interests-heading">What I’m <span>exploring.</span></h2></div>
            <ul className="interest-tags">{portfolio.focus.split(" · ").map((interest) => <li key={interest}>{interest}</li>)}</ul>
          </section>

          <section className="content-section projects-section" id="projects" aria-labelledby="projects-heading">
            <div className="section-heading section-heading-row"><div><span className="eyebrow">05 / SELECTED WORK</span><h2 id="projects-heading">Projects<span>.</span></h2></div><p>A few things I’ve built and areas I’m exploring.</p></div>
            <div className="projects-grid">
              {portfolio.projects.map((project, index) => <Reveal className="bento-card project-card" key={project.title} delay={index * 0.04}>
                {project.screenshot && <Image className="project-screenshot" src={assetPath(project.screenshot.src)} alt={project.screenshot.alt} width={project.screenshot.width} height={project.screenshot.height} unoptimized loading="lazy" />}
                <div className="project-visual" aria-hidden="true"><span>FA<span className="project-star">✳</span></span><span className="project-visual-index">PROJECT / {String(index + 1).padStart(2, "0")}</span></div>
                <div className="project-copy">
                  <div className="project-title-row"><h3>{project.title}</h3><div className="project-links">
                    {isWebUrl(project.github) ? <a className="round-link" href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} on GitHub`}><ArrowIcon /></a> : <span className="round-link link-placeholder">GitHub TODO</span>}
                    {project.demo && isWebUrl(project.demo) && <a className="round-link" href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} live demo`}>Live</a>}
                  </div></div>
                  <p className="project-summary">{project.summary}</p>
                  <p className="project-outcome"><strong>Problem → Solution:</strong> {project.problem} → {project.solution}<br /><strong>Result:</strong> {project.result}</p>
                  <ul className="project-tags" aria-label={`${project.title} technologies`}>{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
                </div>
              </Reveal>)}
            </div>
          </section>

          {portfolio.experience.length > 0 && <section className="content-section experience-section" id="experience" aria-labelledby="experience-heading">
            <div className="section-heading"><span className="eyebrow">06 / EXPERIENCE</span><h2 id="experience-heading">The path <span>so far.</span></h2></div>
            <ol className="experience-timeline">
              {portfolio.experience.map((item) => <li className="experience-entry" key={`${item.organization}-${item.role}`}>
                <article className="bento-card experience-card"><div className="experience-meta"><div><h3>{item.role}</h3><p>{item.organization}</p></div><span>{item.dates}</span></div>
                  <ul>{item.achievements.map((achievement, index) => <li key={`${item.role}-${index}`}>{achievement}</li>)}</ul>
                </article>
              </li>)}
            </ol>
          </section>}

          <section className="content-section contact-section" id="contact" aria-labelledby="contact-heading">
            <div className="section-heading"><span className="eyebrow">07 / CONTACT</span><h2 id="contact-heading">Have a thoughtful project or a complex problem to solve? <span>Let’s talk.</span></h2></div>
            <div className="contact-grid">
              <div className="contact-intro bento-card">
                <span className="card-label">CONNECT</span>
                <p>Connect on one of these profiles or send a message using the form.</p>
                <ul className="social-links" aria-label="Social and professional profiles">
                  {portfolio.primaryLinks.map((link) => <li key={link.name}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.name}<ArrowIcon /></a></li>)}
                  <li>{portfolio.email.startsWith("[TODO:") ? <span className="social-link-placeholder">Email: {portfolio.email}</span> : <a href={`mailto:${portfolio.email}`}>Email<ArrowIcon /></a>}</li>
                </ul>
                <details className="more-links"><summary>More links</summary><ul>{portfolio.moreLinks.map((link) => <li key={link.name}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.name}<ArrowIcon /></a></li>)}</ul></details>
              </div>
              <div className="bento-card form-card"><ContactForm /></div>
            </div>
          </section>

          <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-mark">FA</span><span>{portfolio.name}</span></a><span>© {new Date().getFullYear()} · {portfolio.role}</span><a href="#top">Back to top <ArrowIcon direction="up" /></a></footer>
        </main>
      </div>
    </>
  );
}
