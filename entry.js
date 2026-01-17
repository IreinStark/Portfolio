const entryPage = document.getElementById("entry-page");
const mainSite = document.getElementById("main-site");
const gems = Array.from(document.querySelectorAll(".tile-gem"));

if (!entryPage || !mainSite || gems.length === 0) {
  throw new Error("Entry system: required DOM elements not found.");
}

const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

// --- Scroll lock while entry is active ---
document.body.classList.add("is-entry");

// Enable progressive enhancement hooks (used by About node reveal CSS)
document.documentElement.classList.add("js");

// --- Hero typewriter (runs after reveal) ---
const typewriterEl = document.getElementById("typewriter");
const typewriterText = typewriterEl?.dataset?.text ?? "";

function startTypewriterLoop() {
  if (!typewriterEl || !typewriterText || prefersReducedMotion) {
    if (typewriterEl) typewriterEl.textContent = typewriterText;
    return;
  }

  const full = typewriterText;
  let i = 0;
  let dir = 1; // 1 typing, -1 deleting

  const typeSpeed = 38;      // ms per char
  const deleteSpeed = 22;    // ms per char
  const holdFull = 1100;     // ms
  const holdEmpty = 350;     // ms

  const tickType = () => {
    // If page is still on entry, don't waste cycles
    if (document.body.classList.contains("is-entry")) {
      window.setTimeout(tickType, 200);
      return;
    }

    i += dir;
    i = Math.max(0, Math.min(full.length, i));
    typewriterEl.textContent = full.slice(0, i);

    if (i === full.length) {
      dir = -1;
      window.setTimeout(tickType, holdFull);
      return;
    }
    if (i === 0 && dir === -1) {
      dir = 1;
      window.setTimeout(tickType, holdEmpty);
      return;
    }

    window.setTimeout(tickType, dir === 1 ? typeSpeed : deleteSpeed);
  };

  // Start once the main site is revealed
  window.setTimeout(tickType, 120);
}

// --- About (embedded on Home): one node visible at a time ---
function initAboutNodes() {
  const about = document.getElementById("about");
  if (!about) return;

  const sections = Array.from(about.querySelectorAll(".node-section"));
  if (sections.length === 0) return;

  const dots = Array.from(about.querySelectorAll(".about-node-dot"));
  const dotByNode = new Map(dots.map((d) => [d.getAttribute("data-node"), d]));

  function setActive(activeEl) {
    for (const s of sections) {
      const isActive = s === activeEl;
      s.classList.toggle("is-active", isActive);
      const content = s.querySelector(".node-content");
      if (content) content.setAttribute("aria-hidden", isActive ? "false" : "true");

      const node = s.getAttribute("data-node") ?? "";
      const dot = dotByNode.get(node);
      if (dot) dot.classList.toggle("is-active", isActive);
    }
  }

  if (prefersReducedMotion) {
    // Keep it calm: show the first node without animation, still one-at-a-time.
    setActive(sections[0]);
    return;
  }

  const scores = new Map();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) {
          scores.set(e.target, 0);
          continue;
        }

        const rect = e.boundingClientRect;
        const viewportCenter = window.innerHeight / 2;
        const nodeCenter = rect.top + rect.height / 2;
        const dist = Math.abs(viewportCenter - nodeCenter);
        const centerScore = 1 - Math.min(1, dist / (window.innerHeight * 0.5));
        const score = e.intersectionRatio * 0.7 + centerScore * 0.3;
        scores.set(e.target, score);
      }

      let best = null;
      let bestScore = -1;
      for (const [el, sc] of scores.entries()) {
        if (sc > bestScore) {
          best = el;
          bestScore = sc;
        }
      }
      if (best) setActive(best);
    },
    {
      root: null,
      rootMargin: "-35% 0px -35% 0px",
      threshold: [0, 0.15, 0.35, 0.6, 0.85],
    }
  );

  for (const s of sections) {
    scores.set(s, 0);
    io.observe(s);
  }
}

// --- Pick ONE clickable gem per visit (random card) ---
const activeGem = gems[Math.floor(Math.random() * gems.length)];

// Pulse timing: slow and varied (≈1.5–2.5s)
const pulseDur = (1.5 + Math.random()).toFixed(2);
activeGem.style.setProperty("--pulseDur", `${pulseDur}s`);
activeGem.classList.add("is-active");

for (const g of gems) {
  if (g === activeGem) continue;
  g.classList.add("is-inactive");
  g.setAttribute("aria-hidden", "true");
  g.tabIndex = -1;
  g.disabled = true;
}

// --- Reveal transition ---
function revealMainSite() {
  // Hide entry page, show main site
  entryPage.style.display = "none";
  mainSite.classList.remove("is-hidden");
  mainSite.setAttribute("aria-hidden", "false");

  // Re-enable scrolling
  document.body.classList.remove("is-entry");

  // Trigger stagger intro
  requestAnimationFrame(() => {
    document.body.classList.add("is-revealed");
    startTypewriterLoop();
    initAboutNodes();
  });
}

function enter() {
  if (document.body.classList.contains("is-entering")) return;

  if (prefersReducedMotion) {
    revealMainSite();
    return;
  }

  // Allow scrolling immediately on enter (while the overlay fades out)
  document.body.classList.remove("is-entry");
  document.body.classList.add("is-entering");
  window.setTimeout(() => {
    revealMainSite();
  }, 560);
}

activeGem.addEventListener("click", enter);
activeGem.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    enter();
  }
});

