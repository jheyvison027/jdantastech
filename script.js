(() => {
  "use strict";

  const root = document.documentElement;
  const motionToggle = document.querySelector("#reduce-motion-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const progressBar = document.querySelector("#reading-progress-bar");
  const cookieNotice = document.querySelector("#cookie-notice");
  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch { /* keep the setting for this visit */ }
    },
  };

  const systemMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const motionSaved = storage.get("jdantas-motion-preference");
  let reducedMotion = motionSaved === null ? Boolean(systemMotion?.matches) : motionSaved === "reduced";
  let codeCycleTimer = null;
  let codeIndex = 0;
  const codeSnippets = [
    {
      filename: "architecture.ts",
      source: `<span class="code-muted">01</span> <span class="code-key">const</span> <span class="code-name">system</span> = {\n<span class="code-muted">02</span>   <span class="code-key">interface</span>: <span class="code-string">"experiência clara"</span>,\n<span class="code-muted">03</span>   <span class="code-key">services</span>: [<span class="code-string">"API"</span>, <span class="code-string">"dados"</span>],\n<span class="code-muted">04</span>   <span class="code-key">quality</span>: <span class="code-string">"desde o início"</span>,\n<span class="code-muted">05</span>   <span class="code-key">delivery</span>: <span class="code-string">"contínua"</span>\n<span class="code-muted">06</span> };`,
    },
    {
      filename: "api.ts",
      source: `<span class="code-muted">01</span> <span class="code-key">async function</span> <span class="code-name">handleRequest</span>(input) {\n<span class="code-muted">02</span>   <span class="code-key">const</span> request = <span class="code-key">await</span> validate(input);\n<span class="code-muted">03</span>   <span class="code-key">const</span> result = <span class="code-key">await</span> service.run(request);\n<span class="code-muted">04</span>   <span class="code-key">return</span> response.ok(result);\n<span class="code-muted">05</span> }`,
    },
    {
      filename: "deploy.yml",
      source: `<span class="code-muted">01</span> <span class="code-key">steps</span>:\n<span class="code-muted">02</span>   - <span class="code-name">name</span>: validar alterações\n<span class="code-muted">03</span>     <span class="code-key">run</span>: npm run check\n<span class="code-muted">04</span>   - <span class="code-name">name</span>: preparar entrega\n<span class="code-muted">05</span>     <span class="code-key">run</span>: npm run build`,
    },
  ];

  function showCodeSnippet(index) {
    const code = document.querySelector("#hero-code");
    const filename = document.querySelector("#code-filename");
    const snippet = codeSnippets[index % codeSnippets.length];
    if (!code || !filename || !snippet) return;
    code.classList.remove("code-transition");
    if (!reducedMotion) void code.offsetWidth;
    code.innerHTML = snippet.source;
    filename.textContent = snippet.filename;
    if (!reducedMotion) code.classList.add("code-transition");
    codeIndex = index % codeSnippets.length;
  }

  function syncCodeCycle() {
    window.clearInterval(codeCycleTimer);
    codeCycleTimer = null;
    if (reducedMotion || document.hidden || !document.querySelector("#hero-code")) return;
    codeCycleTimer = window.setInterval(() => {
      showCodeSnippet(codeIndex + 1);
    }, 6000);
  }

  function setMotionPreference(reduced, persist = true) {
    reducedMotion = reduced;
    root.dataset.motion = reduced ? "reduced" : "full";
    if (motionToggle) motionToggle.checked = reduced;
    document.querySelectorAll(".architecture-lines").forEach((svg) => {
      if (reduced) svg.pauseAnimations?.();
      else svg.unpauseAnimations?.();
    });
    syncCodeCycle();
    if (persist) storage.set("jdantas-motion-preference", reduced ? "reduced" : "full");
  }

  setMotionPreference(reducedMotion, false);
  motionToggle?.addEventListener("change", () => setMotionPreference(motionToggle.checked));
  systemMotion?.addEventListener?.("change", (event) => {
    if (storage.get("jdantas-motion-preference") === null) setMotionPreference(event.matches, false);
  });
  document.addEventListener("visibilitychange", syncCodeCycle);
  document.querySelector("[data-code-next]")?.addEventListener("click", () => showCodeSnippet(codeIndex + 1));

  // Keep a keyboard user oriented in the small-screen menu.
  function closeMenu({ returnFocus = false } = {}) {
    if (!menuButton || !nav) return;
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menu");
    if (returnFocus) menuButton.focus();
  }

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    nav?.classList.toggle("is-open", !isOpen);
    if (!isOpen) nav?.querySelector("a")?.focus({ preventScroll: true });
  });

  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") closeMenu({ returnFocus: true });
  });
  window.matchMedia("(min-width: 761px)").addEventListener?.("change", (event) => {
    if (event.matches) closeMenu();
  });

  // Reading progress updates at most once per animation frame.
  let progressFrame = 0;
  function updateProgress() {
    if (!progressBar) return;
    if (progressFrame) window.cancelAnimationFrame(progressFrame);
    progressFrame = window.requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const amount = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressBar.style.width = `${amount}%`;
    });
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  // Reveal content only when it approaches the viewport. If unavailable, keep it visible.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.matches('[data-lab="counter"]')) playCounter();
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -32px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Spring detent. Pointer drag tilts the tile; click or keyboard replays its response.
  const springTile = document.querySelector(".spring-tile");
  let dragging = false;
  let pointerStart = null;
  function replaySpring() {
    if (!springTile) return;
    springTile.classList.remove("is-active");
    void springTile.offsetWidth;
    springTile.classList.add("is-active");
    window.setTimeout(() => springTile.classList.remove("is-active"), reducedMotion ? 40 : 700);
  }
  springTile?.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    pointerStart = { x: event.clientX, y: event.clientY };
    springTile.classList.add("is-dragging");
    springTile.setPointerCapture?.(event.pointerId);
  });
  springTile?.addEventListener("pointermove", (event) => {
    if (!dragging || !pointerStart || reducedMotion) return;
    const dx = Math.max(-12, Math.min(12, (event.clientX - pointerStart.x) / 5));
    const dy = Math.max(-10, Math.min(10, (event.clientY - pointerStart.y) / 5));
    springTile.style.setProperty("--tilt-x", `${-dy}deg`);
    springTile.style.setProperty("--tilt-y", `${dx}deg`);
  });
  function releaseSpring() {
    if (!springTile || !dragging) return;
    dragging = false;
    springTile.classList.remove("is-dragging");
    springTile.style.removeProperty("--tilt-x");
    springTile.style.removeProperty("--tilt-y");
    replaySpring();
  }
  springTile?.addEventListener("pointerup", releaseSpring);
  springTile?.addEventListener("pointercancel", releaseSpring);
  springTile?.addEventListener("lostpointercapture", releaseSpring);
  springTile?.addEventListener("click", () => { if (!dragging) replaySpring(); });

  // Pipeline animation can be interrupted and replayed at any time.
  const pipelineCard = document.querySelector('[data-lab="pipeline"]');
  let pipelineRun = 0;
  function replayPipeline() {
    if (!pipelineCard) return;
    const run = ++pipelineRun;
    const nodes = [...pipelineCard.querySelectorAll("[data-pipeline-node]")];
    const links = [...pipelineCard.querySelectorAll(".pipeline-link")];
    const caption = pipelineCard.querySelector(".pipeline-caption");
    nodes.forEach((node) => node.classList.remove("is-current", "is-done"));
    links.forEach((link) => link.classList.remove("is-active"));
    if (reducedMotion) {
      nodes.forEach((node) => node.classList.add("is-done"));
      if (caption) caption.textContent = "Fluxo concluído — demonstração";
      return;
    }
    if (caption) caption.textContent = "Solicitação recebida na interface";
    nodes.forEach((node, index) => {
      window.setTimeout(() => {
        if (run !== pipelineRun) return;
        if (index > 0) {
          nodes[index - 1].classList.remove("is-current");
          nodes[index - 1].classList.add("is-done");
          links[index - 1]?.classList.add("is-active");
        }
        node.classList.add("is-current");
        if (caption) caption.textContent = ["Solicitação recebida na interface", "API processando as regras", "Dados atualizados — demonstração"][index];
        if (index === nodes.length - 1) {
          window.setTimeout(() => {
            if (run !== pipelineRun) return;
            node.classList.remove("is-current");
            node.classList.add("is-done");
            if (caption) caption.textContent = "Fluxo concluído — demonstração";
          }, 560);
        }
      }, index * 650);
    });
  }

  // This number counts illustrative steps, not a company or production metric.
  const counterNumber = document.querySelector("#demo-counter");
  const counterProgress = document.querySelector("#counter-progress");
  const counterMessage = document.querySelector(".counter-message");
  let counterRun = 0;
  function playCounter() {
    if (!counterNumber) return;
    const run = ++counterRun;
    if (reducedMotion) {
      counterNumber.textContent = "3";
      if (counterProgress) counterProgress.style.width = "100%";
      if (counterMessage) counterMessage.textContent = "Demonstração concluída";
      return;
    }
    counterNumber.textContent = "0";
    if (counterProgress) counterProgress.style.width = "0%";
    if (counterMessage) counterMessage.textContent = "Preparando demonstração";
    [1, 2, 3].forEach((value, index) => {
      window.setTimeout(() => {
        if (run !== counterRun) return;
        counterNumber.textContent = String(value);
        if (counterProgress) counterProgress.style.width = `${(value / 3) * 100}%`;
        if (counterMessage) counterMessage.textContent = value === 3 ? "Demonstração concluída" : "Etapa ilustrativa em andamento";
      }, (index + 1) * 360);
    });
  }

  document.querySelectorAll("[data-replay]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.replay === "spring") replaySpring();
      if (button.dataset.replay === "pipeline") replayPipeline();
      if (button.dataset.replay === "counter") playCounter();
    });
  });

  // Prepare an email draft locally. The site never submits this form to a server.
  const contactForm = document.querySelector("#contact-form");
  const formFeedback = document.querySelector("#form-feedback");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const subject = encodeURIComponent(`Contato pelo site JDANTAS TECH — ${name}`);
    const body = encodeURIComponent(`Nome: ${name}\nE-mail: ${email}\n\n${message}`);
    if (formFeedback) {
      formFeedback.textContent = "Rascunho preparado. Confira seu aplicativo de e-mail e envie por lá.";
      formFeedback.classList.remove("is-visible");
      void formFeedback.offsetWidth;
      formFeedback.classList.add("is-visible");
    }
    window.location.href = `mailto:jheyvisondantas027@outlook.com?subject=${subject}&body=${body}`;
  });

  // The site has no optional cookies or tracking. This only acknowledges the notice.
  const cookieDismissed = storage.get("jdantas-storage-notice") === "seen";
  if (cookieNotice && !cookieDismissed) {
    window.setTimeout(() => {
      cookieNotice.hidden = false;
      cookieNotice.classList.add("is-visible");
    }, reducedMotion ? 0 : 650);
  }
  document.querySelector("#cookie-dismiss")?.addEventListener("click", () => {
    storage.set("jdantas-storage-notice", "seen");
    if (cookieNotice) {
      cookieNotice.classList.remove("is-visible");
      window.setTimeout(() => { cookieNotice.hidden = true; }, reducedMotion ? 0 : 220);
    }
  });

  const year = document.querySelector("#copyright-year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
