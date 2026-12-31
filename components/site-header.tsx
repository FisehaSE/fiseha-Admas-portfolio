"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  const [activeSection, setActiveSection] = useState("top");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sectionIds = ["top", "about", "skills", "projects", ...(portfolio.experience.length ? ["experience"] : []), "contact"];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: [0, 0.15, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label={`${portfolio.name}, home`} onClick={closeMenu}>
        <span className="wordmark-mark">FA</span>
        <span>{portfolio.name}</span>
      </a>
      <nav className={`desktop-nav${menuOpen ? " is-open" : ""}`} id="main-navigation" aria-label="Main navigation">
        <a href="#about" aria-current={activeSection === "about" ? "location" : undefined} onClick={closeMenu}>About</a>
        <a href="#skills" aria-current={activeSection === "skills" ? "location" : undefined} onClick={closeMenu}>Skills</a>
        <a href="#projects" aria-current={activeSection === "projects" ? "location" : undefined} onClick={closeMenu}>Projects</a>
        {portfolio.experience.length > 0 && <a href="#experience" aria-current={activeSection === "experience" ? "location" : undefined} onClick={closeMenu}>Experience</a>}
        <a href="#contact" aria-current={activeSection === "contact" ? "location" : undefined} onClick={closeMenu}>Contact</a>
      </nav>
      <div className="header-actions">
        <a className="header-avatar" href="#about" aria-label="About Fiseha Admas" onClick={closeMenu}>
          <Image src={`${siteBasePath}${portfolio.images.portraitSmall}`} alt="" width={48} height={48} unoptimized className="header-avatar-image" />
        </a>
        <ThemeToggle />
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
