import { heroPhrases } from "../domain/portfolio-content.js";

export function initHeroTypewriter() {
  const element = document.getElementById("typewriter");
  if (!element) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = heroPhrases[0];
    return;
  }

  let phraseIndex = 0;
  let characterIndex = 0;
  let deleting = false;
  const tick = () => {
    const phrase = heroPhrases[phraseIndex];
    characterIndex += deleting ? -1 : 1;
    element.textContent = phrase.slice(0, characterIndex);
    if (characterIndex === phrase.length) {
      deleting = true;
      window.setTimeout(tick, 2000);
      return;
    }
    if (characterIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % heroPhrases.length;
    }
    window.setTimeout(tick, deleting ? 50 : 100);
  };
  tick();
}

export function initPhoneTypewriter() {
  const phoneNumbers = [...document.querySelectorAll(".phone-typewriter")];
  if (!phoneNumbers.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    phoneNumbers.forEach((phone) => {
      const output = phone.querySelector(".phone-text");
      if (output) output.textContent = phone.dataset.text ?? "";
    });
    return;
  }

  const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));
  const characterDelay = (character) => {
    if (character === "📞") return 650;
    if ("𝟗𝟖𝟕𝟔𝟓𝟒𝟑𝟐𝟏𝟎".includes(character)) return 480;
    return 420;
  };
  const type = async (phone, value) => {
    const output = phone.querySelector(".phone-text");
    if (!output) return;
    output.textContent = "";
    output.classList.add("is-typing");
    for (const character of Array.from(value)) {
      output.textContent += character;
      await wait(characterDelay(character));
    }
  };
  const erase = async (phone) => {
    const output = phone.querySelector(".phone-text");
    if (!output) return;
    output.classList.add("is-typing");
    while (output.textContent.length) {
      output.textContent = Array.from(output.textContent).slice(0, -1).join("");
      await wait(260);
    }
    output.classList.remove("is-typing");
  };
  const cycle = async () => {
    if (phoneNumbers.length < 2) return;
    const [first, second] = phoneNumbers;
    await type(first, first.dataset.text ?? "");
    await wait(1400);
    first.querySelector(".phone-text")?.classList.remove("is-typing");
    await type(second, second.dataset.text ?? "");
    await wait(1800);
    await erase(second);
    await wait(700);
    await erase(first);
    await wait(1600);
    void cycle();
  };
  void cycle();
}
