// =========================================================
// CONFIG: Replace this URL with your Telegram channel link
// Example: "https://t.me/my_support_channel"
// =========================================================
const TELEGRAM_CHANNEL_URL = "https://t.me/+6AM-x07ifXpiYTU1";

document.addEventListener("DOMContentLoaded", () => {
  const cards = Array.from(document.querySelectorAll(".topic-card"));
  const triggers = cards.map((card) => card.querySelector(".topic-trigger"));
  const toggleAllBtn = document.getElementById("toggleAllBtn");
  const telegramLinks = document.querySelectorAll("[data-telegram-link]");
  const telegramSection = document.getElementById("telegramSection");
  const stickyCta = document.getElementById("stickyCta");
  const stickyTelegramBtn = document.getElementById("stickyTelegramBtn");

  // 1. Apply the configured Telegram channel URL to all links
  telegramLinks.forEach((link) => {
    link.setAttribute("href", TELEGRAM_CHANNEL_URL);
  });

  // 2. Helper to open or close a single topic card
  function setCardState(card, isOpen) {
    const trigger = card.querySelector(".topic-trigger");
    const panel = card.querySelector(".topic-panel");
    const panelLinks = panel.querySelectorAll("a, button");

    card.classList.toggle("is-open", isOpen);
    trigger.setAttribute("aria-expanded", String(isOpen));
    panel.setAttribute("aria-hidden", String(!isOpen));

    panelLinks.forEach((el) => {
      el.setAttribute("tabindex", isOpen ? "0" : "-1");
    });
  }

  // Keep "Expand all / Collapse all" button synced
  function updateToggleAllButton() {
    if (!toggleAllBtn) return;
    const allOpen = cards.every((card) => card.classList.contains("is-open"));
    toggleAllBtn.textContent = allOpen ? "Collapse all" : "Expand all";
    toggleAllBtn.setAttribute("aria-pressed", String(allOpen));
  }

  // 3. Accordion tap behavior (one open at a time for clean mobile reading)
  cards.forEach((card, index) => {
    const trigger = triggers[index];

    trigger.addEventListener("click", () => {
      const willOpen = !card.classList.contains("is-open");

      cards.forEach((otherCard) => {
        if (otherCard !== card) {
          setCardState(otherCard, false);
        }
      });

      setCardState(card, willOpen);
      updateToggleAllButton();
    });

    // Keyboard navigation (ArrowUp / ArrowDown / Home / End)
    trigger.addEventListener("keydown", (event) => {
      let nextIndex = null;

      if (event.key === "ArrowDown") {
        nextIndex = (index + 1) % triggers.length;
      } else if (event.key === "ArrowUp") {
        nextIndex = (index - 1 + triggers.length) % triggers.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = triggers.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        triggers[nextIndex].focus();
      }
    });
  });

  // 4. Expand all / Collapse all toggle
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      const allOpen = cards.every((card) => card.classList.contains("is-open"));
      const nextState = !allOpen;

      cards.forEach((card) => setCardState(card, nextState));
      updateToggleAllButton();
    });
  }

  // 5. Open a specific topic if opened via URL hash (e.g. #deposit, #withdrawal)
  const initialHash = window.location.hash.replace("#", "").toLowerCase();
  if (initialHash) {
    const targetCard = cards.find((card) => card.dataset.topic === initialHash);
    if (targetCard) {
      setCardState(targetCard, true);
      updateToggleAllButton();
    }
  }

  // 6. Show sticky "Join Telegram" button only when main card is off-screen
  function setStickyVisible(visible) {
    if (!stickyCta || !stickyTelegramBtn) return;
    stickyCta.classList.toggle("is-visible", visible);
    stickyCta.setAttribute("aria-hidden", String(!visible));
    stickyTelegramBtn.setAttribute("tabindex", visible ? "0" : "-1");
  }

  if (telegramSection && stickyCta && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setStickyVisible(!entry.isIntersecting);
      },
      { threshold: 0.08 }
    );
    observer.observe(telegramSection);
  }
});
