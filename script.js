const slides = Array.from(document.querySelectorAll(".slide"));
const stage = document.getElementById("stage");
const progressBar = document.getElementById("progressBar");
const slideNumber = document.getElementById("slideNumber");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const overviewButton = document.getElementById("overviewButton");
const overviewDialog = document.getElementById("overviewDialog");
const overviewGrid = document.getElementById("overviewGrid");
const notesButton = document.getElementById("notesButton");
const restartButton = document.getElementById("restartButton");
const fullscreenButton = document.getElementById("fullscreenButton");
const contactButton = document.getElementById("contactButton");
const contactModal = document.getElementById("contactModal");
const cursorGlow = document.querySelector(".cursor-glow");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGsap = Boolean(window.gsap) && !reducedMotion;

let currentIndex = 0;
let isTransitioning = false;
let wheelLocked = false;
const slideSteps = slides.map(() => 0);

function stopSlideAnimation(slide) {
  if (!hasGsap || !slide) return;
  gsap.killTweensOf(slide);
  gsap.killTweensOf(slide.querySelectorAll("*"));
}

const scenarioData = {
  conservative: { customers: 25, fee: 40, mrr: 1000, arr: 12000 },
  base: { customers: 75, fee: 60, mrr: 4500, arr: 54000 },
  growth: { customers: 150, fee: 75, mrr: 11250, arr: 135000 }
};

const signalWords = ["click", "msg", "lead", "form", "DM", "chat", "ad", "call", "hi", "price"];

function getInitialSlideIndex() {
  const requested = new URLSearchParams(window.location.search).get("slide") || window.location.hash.replace("#slide-", "");
  const slideNumber = Number(requested);
  if (!Number.isFinite(slideNumber)) return 0;
  return Math.min(Math.max(Math.round(slideNumber) - 1, 0), slides.length - 1);
}

function buildSignals() {
  const field = document.querySelector(".signal-field");
  if (!field || field.childElementCount) return;

  for (let i = 0; i < 56; i += 1) {
    const signal = document.createElement("span");
    signal.className = "signal";
    signal.textContent = signalWords[i % signalWords.length];
    signal.style.left = `${6 + Math.random() * 84}%`;
    signal.style.top = `${Math.random() * 62}%`;
    signal.dataset.drift = String(90 + Math.random() * 260);
    field.appendChild(signal);
  }
}

function buildOverview() {
  overviewGrid.innerHTML = "";
  slides.forEach((slide, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "overview-card";
    button.innerHTML = `<strong>${String(index + 1).padStart(2, "0")}</strong><span>${slide.dataset.title}</span>`;
    button.addEventListener("click", () => {
      overviewDialog.close();
      goToSlide(index);
    });
    overviewGrid.appendChild(button);
  });
}

function setProgress() {
  progressBar.style.width = `${((currentIndex + 1) / slides.length) * 100}%`;
  slideNumber.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
}

function setRoadmapStep(step) {
  const slide = slides[7];
  const quarters = slide.querySelectorAll(".quarter");
  slideSteps[7] = step;
  quarters.forEach((quarter, index) => {
    quarter.classList.toggle("active", index === step);
  });

  const line = slide.querySelector(".road-line");
  if (line) {
    line.style.transform = `translateY(-50%) scaleX(${(step + 1) / 4})`;
  }

  const path = slide.querySelector(".market-path");
  if (path) {
    path.style.opacity = step === 3 ? "1" : ".32";
    path.style.transform = step === 3 ? "translateY(0)" : "translateY(10px)";
  }
}

function prepareDrawPaths(root) {
  root.querySelectorAll(".draw-path").forEach((path) => {
    if (!path.getTotalLength) return;
    const length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
  });
}

function finishDrawPaths(root) {
  root.querySelectorAll(".draw-path").forEach((path) => {
    path.style.strokeDashoffset = 0;
  });
}

function animateCounter(element, to, duration = 1.4) {
  if (reducedMotion || duration <= .05) {
    element.textContent = formatNumber(to);
    return;
  }

  const started = window.performance.now();
  const totalMs = duration * 1000;
  const easeOut = (progress) => 1 - Math.pow(1 - progress, 3);

  function tick(now) {
    const progress = Math.min((now - started) / totalMs, 1);
    element.textContent = formatNumber(Math.round(to * easeOut(progress)));
    if (progress < 1) {
      window.requestAnimationFrame(tick);
    }
  }

  window.requestAnimationFrame(tick);
}

function formatNumber(value) {
  return Number(value).toLocaleString("en-US");
}

function resetSlide(slide, options = {}) {
  if (options.kill !== false) {
    stopSlideAnimation(slide);
  }
  prepareDrawPaths(slide);

  slide.querySelectorAll("[data-counter]").forEach((counter) => {
    counter.textContent = "0";
  });

  if (slide.classList.contains("roadmap-slide")) {
    setRoadmapStep(0);
  }

  if (hasGsap) {
    gsap.set(slide.querySelectorAll(".bubble, .typing, .score-result, .lead-card, .customer-card, .quarter, .sector-card, .photo-panel, .message-cloud span, .team-silhouette span, .notification-meter, .mini-bubble, .source-nodes span, .hub-node, .map-node, .market-labels span, .final-lockup, .benchmark"), { clearProps: "all" });
  }
}

function animateSlide(slide) {
  resetSlide(slide, { kill: false });

  if (!hasGsap) {
    finishDrawPaths(slide);
    slide.querySelectorAll("[data-counter]").forEach((counter) => animateCounter(counter, Number(counter.dataset.counter || 0), .01));
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  const titleBits = slide.querySelectorAll(".eyebrow, h1, h2, .statement, .support, .formula");
  const isLocalReality = slide.dataset.title === "Local Reality";

  if (isLocalReality) {
    tl.fromTo(titleBits, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .08 });
  } else {
    tl.fromTo(titleBits, { y: 34, opacity: 0, clipPath: "inset(0 0 100% 0)" }, { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: .85, stagger: .08 });
  }
  tl.to(slide.querySelectorAll(".draw-path"), { strokeDashoffset: 0, duration: 1.35, stagger: .08 }, "-=.35");
  tl.fromTo(slide.querySelectorAll(".benchmark, .source, .developer-note"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .08 }, "-=.8");

  const counters = slide.querySelectorAll("[data-counter]");
  counters.forEach((counter) => animateCounter(counter, Number(counter.dataset.counter || 0)));

  if (slide.dataset.title === "Global Problem") {
    tl.fromTo(".signal", { y: -80, opacity: 0, scale: .86 }, {
      y: (index, target) => Number(target.dataset.drift || 160),
      opacity: (index) => index % 5 === 0 ? .15 : .9,
      scale: (index) => index % 6 === 0 ? .45 : 1,
      duration: 2.5,
      stagger: .018
    }, "-=1.2");
    tl.fromTo(slide.querySelectorAll(".customer-card"), { y: 36, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .7, stagger: .12 }, "-=.7");
  }

  if (isLocalReality) {
    const messages = slide.querySelectorAll(".message-cloud span");
    tl.fromTo(slide.querySelector(".photo-panel"), { y: 22, opacity: 0, scale: .985 }, { y: 0, opacity: 1, scale: 1, duration: .72 }, "-=.55");
    tl.fromTo(slide.querySelectorAll(".team-silhouette span"), { y: 28, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .58, stagger: .08 }, "-=.42");
    tl.fromTo(slide.querySelector(".notification-meter"), { y: -14, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: .52 }, "-=.32");
    tl.fromTo(messages, { y: -30, opacity: 0, scale: .92 }, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: .48,
      stagger: { each: .1, from: "random" }
    }, "-=.2");
    tl.to(slide.querySelector(".notification-meter"), { scale: 1.035, duration: .22, yoyo: true, repeat: 1 }, "-=.15");
  }

  if (slide.dataset.title === "How It Started") {
    tl.fromTo(slide.querySelector(".origin-photo"), { clipPath: "inset(0 100% 0 0)", y: 22, rotate: -4 }, { clipPath: "inset(0 0% 0 0)", y: 0, rotate: -1, duration: 1.05 }, "-=.75");
    tl.fromTo(slide.querySelector(".timeline-dot"), { scale: 0 }, { scale: 1, duration: .45 }, "-=.2");
  }

  if (slide.dataset.title === "Solution") {
    tl.fromTo(slide.querySelectorAll(".mini-bubble"), { x: -90, opacity: 0 }, { x: 0, opacity: 1, duration: .7, stagger: .09 }, "-=.65");
    tl.fromTo(slide.querySelector(".ai-core"), { scale: .74, opacity: 0 }, { scale: 1, opacity: 1, duration: .7 }, "-=.4");
    tl.fromTo(slide.querySelector(".core-ring"), { rotate: 0 }, { rotate: 360, duration: 6, repeat: -1, ease: "none" }, "-=.2");
    tl.fromTo(slide.querySelectorAll(".lead-card"), { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: .7, stagger: .12 }, "-=.6");
  }

  if (slide.dataset.title === "Product Experience") {
    tl.fromTo(slide.querySelector(".phone-demo"), { y: 60, opacity: 0, rotateY: -8 }, { y: 0, opacity: 1, rotateY: 0, duration: .9 }, "-=.7");
    tl.fromTo(slide.querySelectorAll(".bubble"), { y: 18, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .42, stagger: .32 }, "-=.3");
    tl.fromTo(slide.querySelector(".typing"), { opacity: 0 }, { opacity: 1, duration: .25 }, "-=.1");
    tl.to(slide.querySelectorAll(".typing i"), { y: -5, repeat: 5, yoyo: true, duration: .22, stagger: .06 });
    tl.fromTo(slide.querySelector(".score-result"), { y: 24, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: .65 });
  }

  if (slide.dataset.title === "Who We Serve") {
    tl.fromTo(slide.querySelectorAll(".sector-card"), { y: 42, opacity: 0, clipPath: "inset(24% 0 0 0)" }, { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: .8, stagger: .1 }, "-=.65");
  }

  if (slide.dataset.title === "Model & Advantage") {
    tl.fromTo(slide.querySelectorAll(".pricing-panel article, .advantage-panel p"), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .08 }, "-=.55");
    tl.fromTo(slide.querySelectorAll(".source-nodes span"), { scale: .82, opacity: 0 }, { scale: 1, opacity: 1, duration: .52, stagger: .08 }, "-=.35");
    tl.fromTo(slide.querySelector(".hub-node"), { scale: .78, opacity: 0 }, { scale: 1, opacity: 1, duration: .55 }, "-=.2");
  }

  if (slide.dataset.title === "Next 12 Months") {
    tl.fromTo(slide.querySelector(".roadmap-track"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .75 }, "-=.55");
    tl.fromTo(slide.querySelector(".quarter.active"), { y: 28, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: .6 }, "-=.2");
  }

  if (slide.dataset.title === "Projection Plan") {
    tl.fromTo(slide.querySelector(".projection-console"), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .75 }, "-=.6");
    tl.fromTo(slide.querySelectorAll(".projection-stats article"), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .06 }, "-=.35");
  }

  if (slide.dataset.title === "Vision") {
    tl.fromTo(slide.querySelector(".world-map"), { clipPath: "circle(12% at 62% 50%)", opacity: .6 }, { clipPath: "circle(80% at 62% 50%)", opacity: 1, duration: 1.05 }, "-=.7");
    tl.fromTo(slide.querySelectorAll(".map-node"), { scale: 0, transformOrigin: "center" }, { scale: 1, duration: .38, stagger: .07 }, "-=.45");
    tl.fromTo(slide.querySelectorAll(".market-labels span"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .42, stagger: .05 }, "-=.3");
    tl.fromTo(slide.querySelector(".final-lockup"), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .55 }, "-=.15");
  }
}

function transitionTo(nextIndex) {
  if (nextIndex === currentIndex || nextIndex < 0 || nextIndex >= slides.length || isTransitioning) return;

  isTransitioning = true;
  const previousSlide = slides[currentIndex];
  const nextSlide = slides[nextIndex];
  const direction = nextIndex > currentIndex ? 1 : -1;

  slideSteps[nextIndex] = 0;

  if (hasGsap) {
    stopSlideAnimation(previousSlide);
    stopSlideAnimation(nextSlide);

    previousSlide.classList.remove("active");
    gsap.set(previousSlide, { clearProps: "opacity,visibility,transform" });

    currentIndex = nextIndex;
    setProgress();

    slides.forEach((slide, index) => {
      if (index !== currentIndex) slide.classList.remove("active");
    });

    nextSlide.classList.add("active");
    gsap.set(nextSlide, {
      opacity: 1,
      visibility: "visible",
      x: `${2.4 * direction}%`,
      scale: .992
    });
    animateSlide(nextSlide);

    gsap.to(nextSlide, {
      x: "0%",
      scale: 1,
      duration: .32,
      ease: "power3.out",
      onComplete: () => {
        gsap.set(nextSlide, { clearProps: "transform" });
        isTransitioning = false;
      }
    });
  } else {
    previousSlide.classList.remove("active");
    nextSlide.classList.add("active");
    currentIndex = nextIndex;
    setProgress();
    animateSlide(nextSlide);
    isTransitioning = false;
  }
}

function goToSlide(index) {
  transitionTo(index);
}

function nextSlide() {
  const maxStep = Number(slides[currentIndex].dataset.stepTotal || 0);
  if (slideSteps[currentIndex] < maxStep) {
    setRoadmapStep(slideSteps[currentIndex] + 1);
    if (hasGsap) {
      const activeQuarter = slides[currentIndex].querySelector(".quarter.active");
      gsap.fromTo(activeQuarter, { y: 22, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .45, ease: "power3.out" });
    }
    return;
  }
  transitionTo(currentIndex + 1);
}

function previousSlide() {
  if (slideSteps[currentIndex] > 0) {
    setRoadmapStep(slideSteps[currentIndex] - 1);
    return;
  }
  transitionTo(currentIndex - 1);
}

function setScenario(name) {
  const values = scenarioData[name];
  if (!values) return;

  document.querySelectorAll(".scenario-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.scenario === name);
  });

  Object.entries(values).forEach(([key, value]) => {
    const target = document.querySelector(`[data-projection="${key}"]`);
    if (!target) return;
    const current = Number(target.textContent.replace(/,/g, "")) || 0;

    if (!hasGsap) {
      target.textContent = formatNumber(value);
      return;
    }

    const state = { value: current };
    gsap.to(state, {
      value,
      duration: .7,
      ease: "power3.out",
      onUpdate: () => {
        target.textContent = formatNumber(Math.round(state.value));
      }
    });
  });

  const chartLine = document.querySelector(".projection-chart .chart-line");
  const chartPoint = document.querySelector(".projection-chart .chart-point");
  const paths = {
    conservative: "M42 207 C170 192 224 184 330 160 S524 116 618 94",
    base: "M42 207 C170 188 224 168 330 139 S524 78 618 50",
    growth: "M42 207 C158 172 218 134 330 96 S506 42 618 22"
  };
  const points = {
    conservative: [618, 94],
    base: [618, 50],
    growth: [618, 22]
  };

  if (chartLine) chartLine.setAttribute("d", paths[name]);
  if (chartPoint) {
    chartPoint.setAttribute("cx", points[name][0]);
    chartPoint.setAttribute("cy", points[name][1]);
  }
  if (chartLine && hasGsap) {
    prepareDrawPaths(document);
    gsap.to(chartLine, { strokeDashoffset: 0, duration: .8, ease: "power3.out" });
  }
}

function handleTilt(event) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  card.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateZ(0)`;
}

function resetTilt(event) {
  event.currentTarget.style.transform = "";
}

function syncFullscreenState() {
  document.body.classList.toggle("fullscreen-active", Boolean(document.fullscreenElement));
  if (document.fullscreenElement) {
    document.body.classList.remove("fullscreen-fallback");
  }
}

function bindEvents() {
  nextButton.addEventListener("click", nextSlide);
  prevButton.addEventListener("click", previousSlide);
  restartButton.addEventListener("click", () => goToSlide(0));
  notesButton.addEventListener("click", () => document.body.classList.toggle("presenter-mode"));

  fullscreenButton.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        document.body.classList.remove("fullscreen-fallback");
      } else {
        await document.exitFullscreen?.();
      }
    } catch (error) {
      document.body.classList.toggle("fullscreen-fallback");
    }
    syncFullscreenState();
  });

  document.addEventListener("fullscreenchange", syncFullscreenState);

  overviewButton.addEventListener("click", () => overviewDialog.showModal());
  contactButton?.addEventListener("click", () => contactModal.showModal());

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });

  document.querySelectorAll(".scenario-tab").forEach((tab) => {
    tab.addEventListener("click", () => setScenario(tab.dataset.scenario));
  });

  document.addEventListener("keydown", (event) => {
    if (event.target.closest("dialog")) return;
    if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(event.key)) {
      event.preventDefault();
      nextSlide();
    }
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) {
      event.preventDefault();
      previousSlide();
    }
    if (event.key === "Home") goToSlide(0);
    if (event.key === "End") goToSlide(slides.length - 1);
  });

  window.addEventListener("wheel", (event) => {
    if (Math.abs(event.deltaY) < 18 || wheelLocked) return;
    wheelLocked = true;
    if (event.deltaY > 0) nextSlide();
    else previousSlide();
    window.setTimeout(() => {
      wheelLocked = false;
    }, 650);
  }, { passive: true });

  let touchStartX = 0;
  let touchStartY = 0;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerDragging = false;
  let mouseStartX = 0;
  let mouseStartY = 0;
  let mouseDragging = false;
  stage.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });

  stage.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) nextSlide();
    else previousSlide();
  }, { passive: true });

  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") return;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    pointerDragging = true;
  });

  stage.addEventListener("pointerup", (event) => {
    if (!pointerDragging) return;
    pointerDragging = false;
    const dx = event.clientX - pointerStartX;
    const dy = event.clientY - pointerStartY;
    if (Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) nextSlide();
    else previousSlide();
  });

  stage.addEventListener("mousedown", (event) => {
    mouseStartX = event.clientX;
    mouseStartY = event.clientY;
    mouseDragging = true;
  });

  window.addEventListener("mouseup", (event) => {
    if (!mouseDragging) return;
    mouseDragging = false;
    const dx = event.clientX - mouseStartX;
    const dy = event.clientY - mouseStartY;
    if (Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) nextSlide();
    else previousSlide();
  });

  document.addEventListener("pointermove", (event) => {
    if (!cursorGlow || reducedMotion) return;
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", handleTilt);
    card.addEventListener("pointerleave", resetTilt);
  });
}

function setupObserver() {
  if (!("IntersectionObserver" in window)) return;
  const observed = document.querySelectorAll(".photo-panel, .sector-card, .world-map, .projection-console, .phone-demo");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  }, { threshold: .2 });
  observed.forEach((item) => observer.observe(item));
}

function init() {
  buildSignals();
  buildOverview();
  bindEvents();
  setupObserver();
  currentIndex = getInitialSlideIndex();
  slides.forEach((slide, index) => {
    slide.classList.toggle("active", index === currentIndex);
  });
  setProgress();
  prepareDrawPaths(document);
  setRoadmapStep(0);
  animateSlide(slides[currentIndex]);
}

init();
