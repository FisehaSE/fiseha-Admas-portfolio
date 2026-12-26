export function initVisualEffects() {
  const title = document.querySelector(".animated-title");
  if (title) {
    title.replaceChildren(
      ...Array.from(title.textContent ?? "", (character) => {
        const span = document.createElement("span");
        span.textContent = character === " " ? "\u00a0" : character;
        return span;
      }),
    );
  }

  const animatedElements = document.querySelectorAll(".card, .interest-pill");
  if (!("IntersectionObserver" in window)) {
    animatedElements.forEach((element) => element.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number.parseFloat(entry.target.dataset.delay ?? "0") || 0;
          window.setTimeout(() => entry.target.classList.add("visible"), delay * 1000);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2 },
    );
    animatedElements.forEach((element) => observer.observe(element));
  }

  document.querySelectorAll(".magnetic").forEach((element) => {
    element.addEventListener("mousemove", (event) => {
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      element.style.transform = `translate(${x * 10}px, ${y * 10}px)`;
    });
    element.addEventListener("mouseleave", () => {
      element.style.transform = "";
    });
  });
}
