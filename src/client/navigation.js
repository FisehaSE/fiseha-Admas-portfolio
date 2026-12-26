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
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  };

  const directMessageLink = sectionLinks.find(
    (link) => link.getAttribute("href") === "#direct-message",
  );
  const directMessagePanel = document
    .getElementById("direct-message")
    ?.querySelector(".contact-container");

  directMessageLink?.addEventListener("click", (event) => {
    event.preventDefault();
    if (window.location.hash !== "#direct-message") {
      window.history.pushState(null, "", "#direct-message");
    }
    setActiveSection("direct-message");
    directMessagePanel?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });
  });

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
    { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
  );
  sections.forEach((section) => observer.observe(section));

  const initialSection = window.location.hash === "#direct-message" ? "direct-message" : "about";
  setActiveSection(initialSection);
  if (initialSection === "direct-message") {
    window.requestAnimationFrame(() => directMessagePanel?.scrollIntoView({ block: "center" }));
  }
}
