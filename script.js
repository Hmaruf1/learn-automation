// ============================================
// CIRCUITRY — interactions
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initActiveNavHighlight();
  initScrollProgress();
  initRevealOnScroll();
  initPartsTabs();
  initWorkflowDiagram();
});

/* ---------- Mobile nav toggle ---------- */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Active nav link on scroll ---------- */
function initActiveNavHighlight() {
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  if (!navLinks.length) return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active-link', link.getAttribute('href') === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- Top scroll progress trace ---------- */
function initScrollProgress() {
  const bar = document.getElementById('traceProgress');
  if (!bar) return;

  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${pct}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------- Reveal-on-scroll for cards/timeline ---------- */
function initRevealOnScroll() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 6) * 60}ms`;
    observer.observe(el);
  });
}

/* ---------- Parts tabs (Hick's Law: progressive disclosure) ---------- */
function initPartsTabs() {
  const wrapper = document.getElementById('partsTabs');
  if (!wrapper) return;

  const tabButtons = wrapper.querySelectorAll('.tab-btn');
  const panels = wrapper.querySelectorAll('.tab-panel');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');

      tabButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });

      panels.forEach((panel) => {
        panel.classList.toggle('active', panel.getAttribute('data-panel') === target);
      });
    });
  });
}

/* ---------- Workflow signal-flow diagram ---------- */
function initWorkflowDiagram() {
  const stages = document.querySelectorAll('.flow-stage');
  const details = document.querySelectorAll('.flow-detail-inner');
  if (!stages.length) return;

  let autoplayIndex = 0;
  let autoplayTimer = null;

  const activateStage = (key) => {
    stages.forEach((s) => s.classList.toggle('active', s.getAttribute('data-stage') === key));
    details.forEach((d) => d.classList.toggle('active', d.getAttribute('data-detail') === key));
  };

  stages.forEach((stage, index) => {
    stage.addEventListener('click', () => {
      autoplayIndex = index;
      activateStage(stage.getAttribute('data-stage'));
      stopAutoplay();
    });
  });

  function stepAutoplay() {
    autoplayIndex = (autoplayIndex + 1) % stages.length;
    activateStage(stages[autoplayIndex].getAttribute('data-stage'));
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(stepAutoplay, 4200);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  // Only autoplay once the diagram is visible, and respect reduced-motion users
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    const flowSection = document.getElementById('workflow');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) startAutoplay();
          else stopAutoplay();
        });
      },
      { threshold: 0.4 }
    );
    if (flowSection) observer.observe(flowSection);
  }
}
