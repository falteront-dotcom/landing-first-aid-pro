/* ═══════════════════════════════════════════════════════
   Харитонова Е.А. — Animation Stack
   GSAP + ScrollTrigger + SplitType + Vanilla-Tilt
   ═══════════════════════════════════════════════════════ */

const body = document.body;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── 1. Lucide Icons ─── */
if (window.lucide) lucide.createIcons();

/* ─── 2. Mobile Nav ─── */
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = body.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      body.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ─── 3. Active Nav Link ─── */
const activePage = body.dataset.page;
if (activePage) {
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === activePage) link.classList.add('active');
  });
}

/* ─── 4. GSAP + ScrollTrigger Animations ─── */
if (window.gsap && window.ScrollTrigger && !prefersReduced) {
  gsap.registerPlugin(ScrollTrigger);

  // Helper: create a scroll-triggered fromTo() animation.
  // CSS sets .reveal { opacity: 0 }, so we use fromTo() to explicitly
  // define both start and end states (prevents gsap.from() target ambiguity).
  function revealAnim(targets, fromVars, triggerEl) {
    const trig = triggerEl || (targets.length ? targets[0] : targets);
    // Separate GSAP tween options from animated properties
    const { duration, ease, stagger, delay, ...from } = fromVars;
    const to = { duration: duration || 0.9, ease: ease || 'power3.out' };
    if (stagger !== undefined) to.stagger = stagger;
    if (delay !== undefined) to.delay = delay;
    // Build explicit "to" values — always animate to the natural visible state
    if ('opacity' in from) to.opacity = 1;
    if ('y' in from) to.y = 0;
    if ('x' in from) to.x = 0;
    if ('scale' in from) to.scale = 1;
    if ('rotationX' in from) to.rotationX = 0;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: trig,
        start: 'top 88%',
        once: true,
      },
    });
    tl.fromTo(targets, from, to);
    return tl;
  }

  // ── Reveal: fade-up on scroll ──
  // Skip elements handled by other animations (grid cards, hero, cta, source-panel)
  gsap.utils.toArray('.reveal').forEach(el => {
    if (el.closest('.grid')) return;
    if (el.closest('.hero')) return;
    if (el.classList.contains('cta') || el.closest('.cta')) return;
    if (el.classList.contains('source-panel')) return;
    revealAnim(el, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out' });
  });

  // ── SplitText: h1 stagger animation ──
  if (window.SplitType) {
    gsap.utils.toArray('h1').forEach(h1 => {
      const split = new SplitType(h1, { types: 'chars,words' });
      const tl = revealAnim(split.chars, {
        y: 60, opacity: 0, rotationX: -30,
        stagger: 0.02, duration: 0.8, ease: 'power3.out',
      }, h1);
      // Fix: SplitType inline-block chars break .text-gradient's background-clip:text.
      // After typing animation, switch chars to inline to restore the gradient fill.
      const gradient = h1.querySelector('.text-gradient');
      if (gradient) {
        tl.eventCallback('onComplete', () => {
          gradient.querySelectorAll('.char, .word').forEach(el => {
            el.style.display = 'inline';
            el.style.transform = 'none';
            // Restore transparent color so parent's background-clip:text gradient shows
            el.style.color = 'transparent';
            el.style.webkitTextFillColor = 'transparent';
          });
        });
      }
    });
  }

  // ── Stat counter animation ──
  gsap.utils.toArray('.stat strong').forEach(el => {
    const text = el.textContent;
    const num = parseFloat(text.replace(/[^0-9.]/g, ''));
    if (isNaN(num) || num === 0) return;
    const suffix = text.replace(/[0-9.,]/g, '').trim();
    const obj = { val: 0 };
    gsap.to(obj, {
      val: num,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate() {
        const v = Math.round(obj.val);
        el.textContent = (num > 100 ? Number(v).toLocaleString('ru-RU') : v) + (suffix ? ' ' + suffix : '');
      },
    });
  });

  // ── Card stagger (per grid) ──
  gsap.utils.toArray('.grid').forEach(grid => {
    const cards = grid.querySelectorAll('.card');
    if (cards.length === 0) return;
    revealAnim(cards, {
      y: 40, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out',
    }, grid);
  });

  // ── Timeline items stagger ──
  gsap.utils.toArray('.timeline').forEach(tl => {
    const items = tl.querySelectorAll('.timeline-item');
    if (items.length === 0) return;
    revealAnim(items, {
      x: -30, opacity: 0, stagger: 0.12, duration: 0.6, ease: 'power3.out',
    }, tl);
  });

  // ── Hero entrance (no ScrollTrigger — plays immediately) ──
  const heroSection = document.querySelector('.hero');
  if (heroSection) {
    const heroText = heroSection.querySelector('.reveal');
    const heroVisual = heroSection.querySelector('.hero-visual');
    if (heroText) gsap.fromTo(heroText, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.15 });
    if (heroVisual) gsap.fromTo(heroVisual, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay: 0.3 });
  }

  // ── Parallax on media-frame images ──
  gsap.utils.toArray('.media-frame img').forEach(img => {
    gsap.to(img, {
      y: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: img.closest('.split') || img,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    });
  });

  // ── CTA section ──
  gsap.utils.toArray('.cta').forEach(cta => {
    revealAnim(cta, { scale: 0.94, opacity: 0, duration: 0.9, ease: 'power3.out' });
  });

  // ── Source panel ──
  gsap.utils.toArray('.source-panel').forEach(panel => {
    revealAnim(panel, { x: -40, opacity: 0, duration: 0.9, ease: 'power3.out' });
  });

  // ── Safety: force-reveal any .reveal still hidden after page load ──
  ScrollTrigger.refresh();
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.querySelectorAll('.reveal').forEach(el => {
        if (parseFloat(getComputedStyle(el).opacity) < 0.1) {
          gsap.to(el, { opacity: 1, clearProps: 'transform', duration: 0.4, ease: 'power2.out' });
        }
      });
    }, 2500);
  });
}

/* ─── 5. Vanilla-Tilt: 3D hover on cards ─── */
if (window.VanillaTilt && !prefersReduced) {
  document.querySelectorAll('.card:not(.image-card), .portrait-card').forEach(el => {
    VanillaTilt.init(el, {
      max: 4,
      speed: 400,
      glare: false,
      perspective: 1200,
      gyroscope: false,
    });
    el.style.transformStyle = 'flat';
  });
}

/* ─── 6. Card mouse glow ─── */
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
});

/* ─── 7. Lottie placeholder ─── */
if (window.lottie) {
  // Future: lottie.loadAnimation({ container, renderer: 'svg', loop: true, autoplay: true, path: 'anim.json' });
}

/* ─── 8. Magnetic buttons ─── */
if (!prefersReduced) {
  document.querySelectorAll('.button').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) translateY(-3px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ─── 9. Smooth scroll for anchor links ─── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
