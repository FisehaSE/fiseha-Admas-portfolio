"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { portfolio, siteBasePath } from "@/data/portfolio";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowIcon } from "@/components/arrow-icon";

export function SiteHeader() {
  const [activeSection, setActiveSection] = useState("top");

  useEffect(() => {
    const sectionIds = ["top", "about", "skills", "contact"];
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

  return (
    <header className="site-header">
      <a className="profile-brand" href="#top" aria-label={`${portfolio.name}, home`}>
        <Image src={`${siteBasePath}${portfolio.images.portraitSmall}`} alt="Portrait of Fiseha Admas" width={96} height={96} unoptimized className="header-profile-image" />
        <span className="profile-brand-name">{portfolio.name}</span>
        <span className="profile-brand-role">{portfolio.role}</span>
      </a>
      <nav className="desktop-nav sidebar-nav" aria-label="Main navigation">
        <a href="#about" aria-current={activeSection === "about" ? "location" : undefined}>About <ArrowIcon direction="right" /></a>
        <a href="#contact" aria-current={activeSection === "contact" ? "location" : undefined}>Contact <ArrowIcon direction="right" /></a>
        <a href="#skills" aria-current={activeSection === "skills" ? "location" : undefined}>Skills <ArrowIcon direction="right" /></a>
      </nav>
      <div className="header-actions">
        <ThemeToggle />
      </div>
    </header>
  );
}
