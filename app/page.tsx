import Image from "next/image";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { ArrowIcon } from "@/components/arrow-icon";

const assetPath = (path: string) => `${siteBasePath}${path}`;
const isWebUrl = (url: string) => url.startsWith("https://") || url.startsWith("http://");

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-shell">
        <SiteHeader />

        <main className="main-column" id="main-content" tabIndex={-1}>
          <div className="main-content">
            <nav className="content-nav" aria-label="Page sections">
              <a href="#about">About</a>
              <a href="#skills">Skills</a>
              <a href="#projects">Projects</a>
              {portfolio.experience.length > 0 && <a href="#experience">Experience</a>}
              <a href="#contact">Contact</a>
            </nav>

            <section className="hero-grid" id="top" aria-label="Introduction">
              <Reveal className="hero-copy bento-card">
                <span className="eyebrow"><span className="status-dot" /> {portfolio.location}</span>
                <p className="hero-kicker">{portfolio.role}</p>
                <p className="hero-intro">{portfolio.heroSummary}</p>
                <div className="hero-actions">
                  <a className="button button-primary" href="#projects">Explore projects <ArrowIcon direction="right" /></a>
                  <a className="button button-secondary" href="#contact">Contact <ArrowIcon direction="down" /></a>
                  <span className="cv-link cv-link-placeholder">CV: [TODO: add PDF]</span>
                </div>
                <div className="hero-footnote"><span>01</span> Full-stack development · APIs · databases</div>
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

            <section className="content-section projects-section" id="projects" aria-labelledby="projects-heading">
              <div className="section-heading section-heading-row">
                <div><span className="eyebrow">01 / SELECTED WORK</span><h2 id="projects-heading">Projects<span>.</span></h2></div>
                <p>A few things I’ve built and areas I’m exploring.</p>
              </div>
              <div className="projects-grid">
                {portfolio.projects.map((project, index) => (
                  <Reveal className="bento-card project-card" key={project.title} delay={index * 0.04}>
                    {project.screenshot && <Image className="project-screenshot" src={assetPath(project.screenshot.src)} alt={project.screenshot.alt} width={project.screenshot.width} height={project.screenshot.height} unoptimized loading="lazy" />}
                    <div className="project-visual" aria-hidden="true"><span>FA<span className="project-star">✳</span></span><span className="project-visual-index">PROJECT / {String(index + 1).padStart(2, "0")}</span></div>
                    <div className="project-copy">
                      <div className="project-title-row">
                        <h3>{project.title}</h3>
                        <div className="project-links">
                          {isWebUrl(project.github)
                            ? <a className="round-link" href={project.github} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on GitHub`}><ArrowIcon /></a>
                            : <span className="round-link link-placeholder">GitHub TODO</span>}
                          {project.demo && isWebUrl(project.demo) && <a className="round-link" href={project.demo} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live demo`}>Live</a>}
                        </div>
                      </div>
                      <p className="project-summary">{project.summary}</p>
                      <p className="project-outcome"><strong>Problem → Solution:</strong> {project.problem} → {project.solution}<br /><strong>Result:</strong> {project.result}</p>
                      <ul className="project-tags" aria-label={`${project.title} technologies`}>{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>

            {portfolio.experience.length > 0 && <section className="content-section experience-section" id="experience" aria-labelledby="experience-heading">
              <div className="section-heading"><span className="eyebrow">02 / EXPERIENCE</span><h2 id="experience-heading">The path <span>so far.</span></h2></div>
              <ol className="experience-timeline">
                {portfolio.experience.map((item) => <li className="experience-entry" key={`${item.organization}-${item.role}`}>
                  <article className="bento-card experience-card">
                    <div className="experience-meta"><div><h3>{item.role}</h3><p>{item.organization}</p></div><span>{item.dates}</span></div>
                    <ul>{item.achievements.map((achievement, index) => <li key={`${item.role}-${index}`}>{achievement}</li>)}</ul>
                  </article>
                </li>)}
              </ol>
            </section>}

            <section className="content-section main-contact" id="contact" aria-labelledby="contact-heading">
              <div className="section-heading"><span className="eyebrow">03 / CONTACT</span><h2 id="contact-heading">Have a thoughtful project or a complex problem to solve? <span>Let’s talk.</span></h2></div>
              <div className="bento-card form-card"><ContactForm /></div>
            </section>

            <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-mark">FA</span><span>{portfolio.name}</span></a><span>© {new Date().getFullYear()} · {portfolio.role}</span><a href="#top">Back to top <ArrowIcon direction="up" /></a></footer>
          </div>
        </main>
      </div>
    </>
  );
}
