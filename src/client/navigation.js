export function initNavigation() {
  const toggle = document.querySelector("#sideNav .navbar-toggler");
  const menu = document.getElementById("navbarSupportedContent");
  if (!(toggle instanceof HTMLButtonElement) || !menu) return;

  const closeMenu = () => {
    menu.classList.remove("show");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    menu.classList.toggle("show", !expanded);
    toggle.setAttribute("aria-expanded", String(!expanded));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true") return;
    closeMenu();
    toggle.focus();
  });

  menu.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 991.98px)").matches) closeMenu();
    });
  });

  const sectionLinks = [...document.querySelectorAll("#sideNav a[href^='#']")].filter((link) =>
    ["#about", "#education", "#skills", "#direct-message"].includes(link.getAttribute("href")),
  );
  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActiveSection = (sectionId) => {
    sectionLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  if (!("IntersectionObserver" in window)) {
    setActiveSection(window.location.hash.slice(1) || "about");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
      if (visibleSection) setActiveSection(visibleSection.target.id);
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.15, 0.35, 0.6, 1] },
  );
  sections.forEach((section) => observer.observe(section));

  const initialSection = sectionLinks.some(
    (link) => link.getAttribute("href") === window.location.hash,
  ) ? window.location.hash.slice(1) : "about";
  setActiveSection(initialSection);
}
