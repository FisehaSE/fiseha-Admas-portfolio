import Image from "next/image";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ProfileSocialLinks, SiteHeader } from "@/components/site-header";
import { Reveal } from "@/components/reveal";
import { ContactForm } from "@/components/contact-form";
import { Guestbook } from "@/components/guestbook";

const assetPath = (path: string) => `${process.env.NODE_ENV === "development" ? "" : siteBasePath}${path}`;

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="portfolio-layout">
        <aside className="profile-sidebar" id="top" aria-label="Profile and navigation">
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
          </div>
        </aside>

        <main className="site-main portfolio-main" id="main-content" tabIndex={-1}>
          <div className="content-shell">
            <section className="profile-name-heading" id="about" aria-label="Portfolio owner">
              <h1>{portfolio.name}</h1>
              <span className="about-label">About me</span>
              <div className="about-summary">
                {portfolio.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>

            <section className="content-section education-section" id="education" aria-labelledby="education-heading">
              <div className="section-heading"><h2 id="education-heading">Education.</h2></div>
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
              <div className="interests-layout">
                <div className="interests-copy">
                  <div className="section-heading"><span className="eyebrow">INTERESTS</span><h2 id="interests-heading">Things I’m <span>exploring.</span></h2></div>
                  <ul className="interest-tags">{portfolio.focus.split(" · ").map((interest) => <li key={interest}>{interest}</li>)}</ul>
                </div>
                <ContactForm />
              </div>
            </section>

            <section className="content-section contact-section" id="contact" aria-labelledby="contact-heading">
              <div className="section-heading"><span className="eyebrow">CONTACT</span><h2 id="contact-heading">Get in <span>touch.</span></h2></div>
              <address className="contact-details">
                <a href={`mailto:${portfolio.email}`}>{portfolio.email}</a>
                {portfolio.phones.map((phone) => <a href={`tel:${phone}`} key={phone}>{phone}</a>)}
              </address>
            </section>

            <section className="content-section guestbook-section" id="guestbook" aria-labelledby="guestbook-heading">
              <div className="section-heading"><span className="eyebrow">GUESTBOOK</span><h2 id="guestbook-heading">Leave a <span>note.</span></h2></div>
              <Guestbook />
            </section>

            <footer className="site-footer"><span>© 2027 All rights reserved.</span></footer>
          </div>
        </main>
      </div>
    </>
  );
}
