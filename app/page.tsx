import Image from "next/image";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ProfileSocialLinks, SiteHeader } from "@/components/site-header";
import { Reveal } from "@/components/reveal";

const assetPath = (path: string) => `${siteBasePath}${path}`;

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-shell">
        <SiteHeader />

        <main className="site-main" id="main-content" tabIndex={-1}>
          <section className="profile-intro" id="top" aria-labelledby="hero-title">
            <Reveal className="profile-intro-card bento-card">
              <div className="profile-visual">
                <Image
                  src={assetPath(portfolio.images.portrait)}
                  alt={`Portrait of ${portfolio.name}`}
                  width={512}
                  height={512}
                  priority
                  unoptimized
                  className="profile-portrait"
                />
                <ProfileSocialLinks />
              </div>
              <div className="hero-copy">
                <span className="profile-status"><span className="status-dot" aria-hidden="true" />{portfolio.availability.status}</span>
                <h1 id="hero-title">{portfolio.name}</h1>
                <a className="profile-title-link" href="#top">{portfolio.role}</a>
                <div className="profile-details">
                  <span><span className="detail-symbol" aria-hidden="true">⌖</span>{portfolio.location}</span>
                </div>
                <p className="hero-intro">{portfolio.bio[0]} {portfolio.bio[1]}</p>
              </div>
            </Reveal>
          </section>

          <section className="content-section education-section" id="education" aria-labelledby="education-heading">
            <div className="section-heading"><span className="eyebrow">01 / EDUCATION</span><h2 id="education-heading">Education.</h2></div>
            <div className="education-grid">
              {portfolio.education.map((education) => <Reveal className="bento-card education-card" key={education.institution}>
                <span className="education-mark" aria-hidden="true">✳</span>
                <h3>{education.institution}</h3>
                <p>{education.degree}</p>
                <div className="education-meta"><span>{education.startDate} — {education.endDate}</span><strong>GPA {education.gpa}</strong></div>
              </Reveal>)}
            </div>
          </section>

          <section className="content-section skills-section" id="skills" aria-labelledby="skills-heading">
            <div className="section-heading"><span className="eyebrow">02 / SKILLS</span><h2 id="skills-heading">Programming languages <span>&amp; tools.</span></h2></div>
            <div className="skills-grid">
              {portfolio.skillCategories.map((group, index) => <Reveal className="bento-card skill-card" key={group.name} delay={index * 0.05}>
                <div className="skill-card-heading"><span className="card-label">{group.name}</span><span className="skill-count">{String(group.items.length).padStart(2, "0")}</span></div>
                <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
              </Reveal>)}
            </div>
          </section>

          <section className="content-section interests-section" id="interests" aria-labelledby="interests-heading">
            <div className="section-heading"><span className="eyebrow">03 / INTERESTS</span><h2 id="interests-heading">Things I’m <span>exploring.</span></h2></div>
            <ul className="interest-tags">{portfolio.focus.split(" · ").map((interest) => <li key={interest}>{interest}</li>)}</ul>
          </section>
          <footer className="site-footer"><a className="wordmark" href="#top"><span>{portfolio.name}</span></a><span>{portfolio.location}</span></footer>
        </main>
      </div>
    </>
  );
}
