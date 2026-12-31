import Image from "next/image";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { ThemeToggle } from "@/components/theme-toggle";

const assetPath = (path: string) => `${siteBasePath}${path}`;
const isWebUrl = (url: string) => url.startsWith("https://") || url.startsWith("http://");

function ArrowIcon() {
  return <span aria-hidden="true" className="arrow-icon">↗</span>;
}

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-shell mx-auto">
        <header className="site-header">
          <a className="wordmark" href="#top" aria-label={`${portfolio.name}, home`}>
            <span className="wordmark-mark">FA</span>
            <span>{portfolio.name}</span>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            {portfolio.experience.length > 0 && <a href="#experience">Experience</a>}
            <a href="#contact">Contact</a>
          </nav>
          <div className="header-actions">
            <a className="header-avatar" href="#about" aria-label="About Fiseha Admas">
              <Image src={assetPath(portfolio.images.portraitSmall)} alt="" width={48} height={48} unoptimized className="header-avatar-image" />
            </a>
            <ThemeToggle />
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <section className="hero-grid" id="top" aria-labelledby="hero-title">
            <Reveal className="hero-copy bento-card">
              <span className="eyebrow"><span className="status-dot" /> {portfolio.location}</span>
              <p className="hero-kicker">{portfolio.role}</p>
              <h1 id="hero-title">{portfolio.name}<span className="hero-period">.</span></h1>
              <p className="hero-intro">{portfolio.heroSummary}</p>
              <div className="hero-actions">
                <a className="button button-primary" href={`${siteBasePath}/assets/Fiseha-Admas-CV.pdf`} download>Download CV <ArrowIcon /></a>
                <a className="text-link" href="#contact">Get in touch <span aria-hidden="true">↓</span></a>
              </div>
              <div className="hero-footnote"><span>01</span> Full-stack development · APIs · databases</div>
            </Reveal>

            <Reveal className="hero-visual bento-card" delay={0.08}>
              <div className="visual-topline"><span>DEVELOPER PROFILE</span><span>ADDIS ABABA · ET</span></div>
              <div className="portrait-wrap">
                <Image src={assetPath(portfolio.images.portrait)} alt="Portrait of Fiseha Admas" width={720} height={720} priority unoptimized sizes="(max-width: 800px) 80vw, 36vw" className="portrait-image" />
                <div className="availability-card">
                  <span className="status-dot" aria-hidden="true" />
                  <div><strong>{portfolio.availability.status}</strong><small>{portfolio.availability.workTypes.join(" · ")}<br />{portfolio.location} · {portfolio.availability.preference}</small></div>
                </div>
                <div className="portrait-stamp" aria-hidden="true"><span>FA</span><i>✳</i></div>
              </div>
              <div className="visual-caption">
                <div><span className="caption-label">CURRENT FOCUS</span><p>{portfolio.focus}</p></div>
                <span className="caption-index">01 / 06</span>
              </div>
            </Reveal>

            <Reveal className="hero-strip bento-card" delay={0.12}>
              <div className="strip-location">
                <Image src={assetPath(portfolio.images.locationFlag)} alt="Flag of Ethiopia" width={32} height={16} unoptimized />
                <span>{portfolio.location}</span>
              </div>
              <p>{portfolio.tagline}</p>
              <a href={portfolio.primaryLinks[0].url} target="_blank" rel="noreferrer">GitHub <ArrowIcon /></a>
            </Reveal>
          </section>

          <section className="content-section about-section" id="about" aria-labelledby="about-heading">
            <div className="section-heading"><span className="eyebrow">01 / ABOUT</span><h2 id="about-heading">Curious by nature.<br /><span>Developer by practice.</span></h2></div>
            <div className="about-grid">
              <Reveal className="bento-card about-card">
                <span className="card-label">A LITTLE ABOUT ME</span>
                {portfolio.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <div className="focus-note"><span className="card-label">CURRENT FOCUS</span><p>{portfolio.focus}</p></div>
              </Reveal>
              <Reveal className="bento-card education-card" delay={0.08}>
                <span className="card-label">EDUCATION</span>
                <span className="education-mark" aria-hidden="true">✳</span>
                <h3>{portfolio.education[0].degree}</h3>
                <p>{portfolio.education[0].institution}</p>
                <div className="education-meta"><span>{portfolio.education[0].startDate} — {portfolio.education[0].endDate}</span><strong>GPA {portfolio.education[0].gpa}</strong></div>
              </Reveal>
            </div>
          </section>

          <section className="content-section" id="skills" aria-labelledby="skills-heading">
            <div className="section-heading section-heading-row"><div><span className="eyebrow">02 / TOOLKIT</span><h2 id="skills-heading">Tools for <span>the work.</span></h2></div><p>Skills grouped by current confidence and learning focus.</p></div>
            <div className="skills-grid">
              {portfolio.skills.map((group, index) => (
                <Reveal className={`bento-card skill-card skill-card-${index + 1}`} key={group.name} delay={index * 0.05}>
                  <div className="skill-card-heading"><span className="card-label">{String(index + 1).padStart(2, "0")} / {group.name.toUpperCase()}</span><span className="skill-count">{String(group.items.length).padStart(2, "0")}</span></div>
                  <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="content-section projects-section" id="projects" aria-labelledby="projects-heading">
            <div className="section-heading section-heading-row"><div><span className="eyebrow">03 / SELECTED WORK</span><h2 id="projects-heading">Projects<span>.</span></h2></div><p>A few things I’ve built and areas I’m exploring.</p></div>
            <div className="projects-grid">
              {portfolio.projects.map((project, index) => (
                <Reveal className="bento-card project-card" key={project.title} delay={index * 0.04}>
                  {project.screenshot && <Image className="project-screenshot" src={assetPath(project.screenshot.src)} alt={project.screenshot.alt} width={project.screenshot.width} height={project.screenshot.height} unoptimized loading="lazy" />}
                  <div className="project-visual" aria-hidden="true"><span>FA<span className="project-star">✳</span></span><span className="project-visual-index">PROJECT / {String(index + 1).padStart(2, "0")}</span></div>
                  <div className="project-copy">
                    <div className="project-title-row"><h3>{project.title}</h3><div className="project-links">
                      {isWebUrl(project.github)
                        ? <a className="round-link" href={project.github} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on GitHub`}><ArrowIcon /></a>
                        : <span className="round-link link-placeholder" aria-label="GitHub link placeholder">GitHub TODO</span>}
                      {project.demo && isWebUrl(project.demo) && <a className="round-link" href={project.demo} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live demo`}>Live</a>}
                    </div></div>
                    <p className="project-summary">{project.summary}</p>
                    <p className="project-outcome"><strong>Problem → Solution:</strong> {project.problem} → {project.solution}<br /><strong>Result:</strong> {project.result}</p>
                    <ul className="project-tags" aria-label={`${project.title} technologies`}>{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {portfolio.experience.length > 0 && <section className="content-section experience-section" id="experience" aria-labelledby="experience-heading">
            <div className="section-heading"><span className="eyebrow">04 / EXPERIENCE</span><h2 id="experience-heading">The path <span>so far.</span></h2></div>
            <ol className="experience-timeline">
              {portfolio.experience.map((item) => <li className="experience-entry" key={`${item.organization}-${item.role}`}>
                <article className="bento-card experience-card">
                  <div className="experience-meta"><div><h3>{item.role}</h3><p>{item.organization}</p></div><span>{item.dates}</span></div>
                  <ul>{item.achievements.map((achievement, index) => <li key={`${item.role}-${index}`}>{achievement}</li>)}</ul>
                </article>
              </li>)}
            </ol>
          </section>}

          <section className="content-section contact-section" id="contact" aria-labelledby="contact-heading">
            <div className="contact-intro bento-card">
              <span className="eyebrow">05 / CONTACT</span>
              <h2 id="contact-heading">Have a thoughtful project or a complex problem to solve? <span>Let’s talk.</span></h2>
              <p>Connect on one of these profiles or send a message using the form.</p>
              <ul className="social-links" aria-label="Social and professional profiles">
                {portfolio.primaryLinks.map((link) => <li key={link.name}><a href={link.url} target="_blank" rel="noreferrer">{link.name}<ArrowIcon /></a></li>)}
                <li><a href={`mailto:${portfolio.email}`}>Email<ArrowIcon /></a></li>
              </ul>
              <details className="more-links"><summary>More links</summary><ul>{portfolio.moreLinks.map((link) => <li key={link.name}><a href={link.url} target="_blank" rel="noreferrer">{link.name}<ArrowIcon /></a></li>)}</ul></details>
            </div>
            <div className="bento-card form-card"><ContactForm /></div>
          </section>
        </main>

        <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-mark">FA</span><span>{portfolio.name}</span></a><span>© {new Date().getFullYear()} · {portfolio.role}</span><a href="#top">Back to top ↑</a></footer>
      </div>
    </>
  );
}
