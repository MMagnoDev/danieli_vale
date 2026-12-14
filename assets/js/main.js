document.documentElement.classList.add('js-loaded');
let lenis = null;

const initSmoothScroll = () => {
  const isReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isReducedMotion) return;

  try {
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
        infinite: false
      });

      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } catch (err) {
    console.warn('Lenis scroll init:', err);
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -24, duration: 1.2 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });
};

const revealAllElements = () => {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
};

const initRevealOnScroll = () => {
  try {
    const isReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReducedMotion) {
      revealAllElements();
      return;
    }

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            obs.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      });

      document.querySelectorAll('.reveal').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
          el.classList.add('active');
        } else {
          revealObserver.observe(el);
        }
      });
    } else {
      revealAllElements();
    }
  } catch (err) {
    console.warn('Fallback reveal:', err);
    revealAllElements();
  }
};

const initServicesCarousel = () => {
  const track = document.querySelector('.services-track');
  if (!track) return;

  const isReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isReducedMotion) return;

  let timer = null;
  let resumeTimer = null;
  let isInteracting = false;
  const intervalMs = 3000;

  const advance = () => {
    if (isInteracting || document.visibilityState === 'hidden') return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 4) return;

    const firstCard = track.querySelector('.service-card');
    if (!firstCard) return;
    const gap = parseFloat(window.getComputedStyle(track).gap) || 20;
    const step = firstCard.getBoundingClientRect().width + gap;

    if (track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      const nextLeft = Math.min(track.scrollLeft + step, maxScroll);
      track.scrollTo({ left: nextLeft, behavior: 'smooth' });
    }
  };

  const start = () => {
    if (timer) clearInterval(timer);
    timer = setInterval(advance, intervalMs);
  };

  const pause = () => {
    isInteracting = true;
    if (resumeTimer) clearTimeout(resumeTimer);
  };

  const resume = () => {
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      isInteracting = false;
    }, 2500);
  };

  track.addEventListener('touchstart', pause, { passive: true });
  track.addEventListener('touchend', resume, { passive: true });
  track.addEventListener('touchcancel', resume, { passive: true });
  track.addEventListener('pointerdown', pause, { passive: true });
  track.addEventListener('pointerup', resume, { passive: true });
  track.addEventListener('mouseenter', pause);
  track.addEventListener('mouseleave', () => {
    isInteracting = false;
  });

  start();
};

window.addEventListener('beforeprint', revealAllElements);

const bootstrap = () => {
  initSmoothScroll();
  initRevealOnScroll();
  initServicesCarousel();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
