const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const revealElements = document.querySelectorAll(".reveal");
const statValues = document.querySelectorAll(".stat-value");
const faqTriggers = document.querySelectorAll(".faq-trigger");
const yearTarget = document.getElementById("year");
const parallaxTarget = document.querySelector("[data-parallax]");
const particleCanvas = document.querySelector(".particle-canvas");

if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

const syncHeaderState = () => {
  if (!header) {
    return;
  }

  header.classList.toggle("is-shrunk", window.scrollY > 16);
};

syncHeaderState();
window.addEventListener("scroll", syncHeaderState, { passive: true });

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    });
  });
}

revealElements.forEach((element) => {
  const delay = element.dataset.delay;
  if (delay) {
    element.style.setProperty("--delay", `${delay}ms`);
  }
});

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("reveal-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px"
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("reveal-visible"));
}

const animateCounter = (element) => {
  if (element.dataset.animated === "true") {
    return;
  }

  element.dataset.animated = "true";

  const target = Number(element.dataset.count || 0);
  const suffix = element.dataset.suffix || "";
  const duration = 1400;
  const startTime = performance.now();

  const tick = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    element.textContent = `${value}${suffix}`;

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    }
  };

  window.requestAnimationFrame(tick);
};

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const statObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.55 }
  );

  statValues.forEach((stat) => statObserver.observe(stat));
} else {
  statValues.forEach((stat) => {
    stat.textContent = `${stat.dataset.count || 0}${stat.dataset.suffix || ""}`;
  });
}

faqTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const isExpanded = trigger.getAttribute("aria-expanded") === "true";
    const content = trigger.nextElementSibling;

    faqTriggers.forEach((otherTrigger) => {
      const otherContent = otherTrigger.nextElementSibling;
      otherTrigger.setAttribute("aria-expanded", "false");

      if (otherContent) {
        otherContent.hidden = true;
      }
    });

    trigger.setAttribute("aria-expanded", String(!isExpanded));

    if (content) {
      content.hidden = isExpanded;
    }
  });
});

if (!prefersReducedMotion && parallaxTarget) {
  window.addEventListener("mousemove", (event) => {
    const moveX = (event.clientX / window.innerWidth - 0.5) * 18;
    const moveY = (event.clientY / window.innerHeight - 0.5) * 18;
    parallaxTarget.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
  });
}

const setupParticles = () => {
  if (!particleCanvas) {
    return;
  }

  const context = particleCanvas.getContext("2d");

  if (!context) {
    return;
  }

  let animationFrameId = 0;
  let particles = [];

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    particleCanvas.width = window.innerWidth * ratio;
    particleCanvas.height = window.innerHeight * ratio;
    particleCanvas.style.width = `${window.innerWidth}px`;
    particleCanvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(46, Math.max(18, Math.floor(window.innerWidth / 34)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 1.8 + 0.6,
      speedX: (Math.random() - 0.5) * 0.18,
      speedY: Math.random() * 0.35 + 0.08,
      alpha: Math.random() * 0.35 + 0.08
    }));
  };

  const draw = () => {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles.forEach((particle) => {
      particle.x += particle.speedX;
      particle.y += particle.speedY;

      if (particle.y > window.innerHeight + 24) {
        particle.y = -24;
        particle.x = Math.random() * window.innerWidth;
      }

      if (particle.x > window.innerWidth + 24) {
        particle.x = -24;
      } else if (particle.x < -24) {
        particle.x = window.innerWidth + 24;
      }

      context.beginPath();
      context.fillStyle = `rgba(123, 170, 255, ${particle.alpha})`;
      context.shadowColor = "rgba(91, 140, 255, 0.4)";
      context.shadowBlur = 14;
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });

    animationFrameId = window.requestAnimationFrame(draw);
  };

  resize();

  if (prefersReducedMotion) {
    draw();
    window.cancelAnimationFrame(animationFrameId);
    return;
  }

  draw();
  window.addEventListener("resize", resize);
};

setupParticles();
