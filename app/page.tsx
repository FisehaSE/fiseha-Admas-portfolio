import Image from "next/image";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ProfileSocialLinks, SiteHeader } from "@/components/site-header";
import { Reveal } from "@/components/reveal";

const assetPath = (path: string) => `${siteBasePath}${path}`;

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="portfolio-layout">
        <aside className="profile-sidebar" id="top" aria-labelledby="hero-title">
          <div className="profile-sidebar-inner">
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
            <a className="profile-title-link" href="#top">{portfolio.role}</a>
            <SiteHeader />
            <span className="profile-status"><span className="status-dot" aria-hidden="true" />{portfolio.availability.status}</span>
            <h1 id="hero-title">{portfolio.name}</h1>
            <div className="profile-details">
              <span><span className="detail-symbol" aria-hidden="true">⌖</span>{portfolio.location}</span>
            </div>
          </div>
        </aside>

        <main className="site-main portfolio-main" id="main-content" tabIndex={-1}>
          <div className="content-shell">
            <section className="content-section about-section" id="about" aria-labelledby="about-heading">
              <div className="section-heading"><span className="eyebrow">ABOUT</span><h2 id="about-heading">A little <span>about me.</span></h2></div>
              <div className="about-card bento-card">
                {portfolio.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>

            <section className="content-section education-section" id="education" aria-labelledby="education-heading">
              <div className="section-heading"><span className="eyebrow">EDUCATION</span><h2 id="education-heading">Education.</h2></div>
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
              <div className="section-heading"><span className="eyebrow">SKILLS</span><h2 id="skills-heading">Programming languages <span>&amp; tools.</span></h2></div>
              <div className="skills-grid">
                {portfolio.skillCategories.map((group, index) => <Reveal className="bento-card skill-card" key={group.name} delay={index * 0.05}>
                  <div className="skill-card-heading"><span className="card-label">{group.name}</span><span className="skill-count">{String(group.items.length).padStart(2, "0")}</span></div>
                  <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                </Reveal>)}
              </div>
            </section>

            <section className="content-section interests-section" id="interests" aria-labelledby="interests-heading">
              <div className="section-heading"><span className="eyebrow">INTERESTS</span><h2 id="interests-heading">Things I’m <span>exploring.</span></h2></div>
              <ul className="interest-tags">{portfolio.focus.split(" · ").map((interest) => <li key={interest}>{interest}</li>)}</ul>
            </section>

            <section className="content-section contact-section" id="contact" aria-labelledby="contact-heading">
              <div className="section-heading"><span className="eyebrow">CONTACT</span><h2 id="contact-heading">Get in <span>touch.</span></h2></div>
              <address className="contact-details">
                <a href={`mailto:${portfolio.email}`}>{portfolio.email}</a>
                {portfolio.phones.map((phone) => <a href={`tel:${phone}`} key={phone}>{phone}</a>)}
              </address>
            </section>

            <footer className="site-footer"><span>{portfolio.name}</span><span>{portfolio.location}</span></footer>
          </div>
        </main>
      </div>
    </>
  );
}
