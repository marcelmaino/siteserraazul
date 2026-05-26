/* ==========================================================================
   SERRA AZUL TURISMO — main.js
   GSAP + ScrollTrigger + Lenis (smooth scroll)
   ========================================================================== */

(() => {
  'use strict';

  /* ----------------------------------------------------------------------
     1. Smooth scroll com Lenis + sincroniza com GSAP ScrollTrigger
     ---------------------------------------------------------------------- */
  let lenis;

  function initLenis() {
    if (typeof Lenis === 'undefined') return;

    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
      touchMultiplier: 1.4,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    window.__lenis = lenis;
  }

  /* ----------------------------------------------------------------------
     2. Header — comportamento de scroll
     ---------------------------------------------------------------------- */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 30) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = document.querySelector('[data-menu-toggle]');
    const menu = document.querySelector('.mobile-menu');
    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        menu.classList.toggle('open');
        toggle.classList.toggle('open');
        document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
      });
      menu.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          menu.classList.remove('open');
          toggle.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }
  }

  /* ----------------------------------------------------------------------
     3. Reveal-on-scroll (sem GSAP, fallback CSS)
     ---------------------------------------------------------------------- */
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ----------------------------------------------------------------------
     4. GSAP — animações de entrada hero
     ---------------------------------------------------------------------- */
  function initHeroAnimations() {
    if (typeof gsap === 'undefined') return;
    const hero = document.querySelector('[data-hero]');
    if (!hero) return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('[data-hero-eyebrow]', { y: 24, opacity: 0, duration: 0.7, clearProps: 'all' }, 0.2)
      .from('[data-hero-title] .word', {
        yPercent: 110,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        clearProps: 'all',
      }, 0.35)
      .from('[data-hero-sub]', { y: 24, opacity: 0, duration: 0.8, clearProps: 'all' }, 0.8)
      .from('[data-hero-cta] > *', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        clearProps: 'all',
      }, 1.0)
      .from('[data-hero-meta] > *', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        clearProps: 'all',
      }, 1.2)
      .from('[data-hero-bg]', {
        scale: 1.15,
        duration: 2.2,
        ease: 'power2.out',
      }, 0);
  }

  /* ----------------------------------------------------------------------
     5. Split de palavras (sem SplitText paid) p/ animação
     ---------------------------------------------------------------------- */
  function splitWords() {
    document.querySelectorAll('[data-split]').forEach((el) => {
      const words = el.textContent.split(/\s+/);
      el.innerHTML = words
        .map(
          (w) =>
            `<span class="word-wrap" style="display:inline-block;overflow:hidden;line-height:1;"><span class="word" style="display:inline-block;will-change:transform;">${w}&nbsp;</span></span>`
        )
        .join('');
    });
  }

  /* ----------------------------------------------------------------------
     6. ScrollTrigger — reveal genérico + parallax + counters
     Usa `once: true` + `clearProps` para nunca deixar elementos invisíveis.
     Também adiciona safety net (timeout) que força reveal caso o trigger
     não dispare por algum motivo.
     ---------------------------------------------------------------------- */
  function initScrollAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const safety = []; // elementos que precisam de fallback

    // Fade-up genérico
    gsap.utils.toArray('[data-anim="fade-up"]').forEach((el) => {
      safety.push(el);
      gsap.fromTo(el,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          clearProps: 'all',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // Stagger filhos
    gsap.utils.toArray('[data-anim="stagger"]').forEach((parent) => {
      const children = parent.querySelectorAll('[data-anim-child]');
      if (!children.length) return;
      children.forEach((c) => safety.push(c));
      gsap.fromTo(children,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          clearProps: 'all',
          scrollTrigger: {
            trigger: parent,
            start: 'top 90%',
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // Parallax leve em imagens
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('[data-parallax-container]') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // Counters numéricos
    gsap.utils.toArray('[data-counter]').forEach((el) => {
      const end = parseFloat(el.dataset.counter);
      const obj = { v: 0 };
      gsap.to(obj, {
        v: end,
        duration: 2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          el.textContent = Math.round(obj.v).toLocaleString('pt-BR');
        },
      });
    });

    // Headline reveal por palavra ao entrar em viewport
    gsap.utils.toArray('[data-anim="words"]').forEach((el) => {
      const words = el.querySelectorAll('.word');
      if (!words.length) return;
      gsap.fromTo(words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          stagger: 0.06,
          clearProps: 'all',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });

    // Refresh após DOM/imagens carregadas
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });

    // Safety net: depois de 3.5s, força visibilidade de qualquer elemento que
    // ainda esteja invisível por falha de trigger (paranoia anti-bug em mobile)
    setTimeout(() => {
      safety.forEach((el) => {
        const cs = getComputedStyle(el);
        if (parseFloat(cs.opacity) < 0.1) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
      ScrollTrigger.refresh();
    }, 3500);
  }

  /* ----------------------------------------------------------------------
     7. Cookie banner simples
     ---------------------------------------------------------------------- */
  function initCookieBanner() {
    const banner = document.querySelector('[data-cookie-banner]');
    if (!banner) return;
    const accepted = localStorage.getItem('sa_cookies_ok');
    if (accepted) return;
    setTimeout(() => banner.classList.add('show'), 1200);
    banner.querySelector('[data-cookie-accept]')?.addEventListener('click', () => {
      localStorage.setItem('sa_cookies_ok', '1');
      banner.classList.remove('show');
    });
  }

  /* ----------------------------------------------------------------------
     8. Tabs (página de pacote)
     ---------------------------------------------------------------------- */
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach((root) => {
      const tabs = root.querySelectorAll('.tab');
      const contents = root.querySelectorAll('.tab-content');
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          tabs.forEach((t) => t.classList.remove('active'));
          contents.forEach((c) => c.classList.remove('active'));
          tab.classList.add('active');
          const target = root.querySelector(`#${tab.dataset.target}`);
          if (target) target.classList.add('active');
        });
      });
    });
  }

  /* ----------------------------------------------------------------------
     9. Anchor links com Lenis
     ---------------------------------------------------------------------- */
  function initAnchorLinks() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (window.__lenis) {
          window.__lenis.scrollTo(target, { offset: -80, duration: 1.4 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     10. Filtros de pacotes
     ---------------------------------------------------------------------- */
  function initFilters() {
    const root = document.querySelector('[data-filter-root]');
    if (!root) return;
    const btns = root.querySelectorAll('[data-filter]');
    const items = root.querySelectorAll('[data-filter-item]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        items.forEach((item) => {
          const cats = (item.dataset.cats || '').split(',');
          const show = filter === 'all' || cats.includes(filter);
          item.style.display = show ? '' : 'none';
        });
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      });
    });
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initLenis();
    splitWords();
    initHeader();
    initReveal();
    initHeroAnimations();
    initScrollAnimations();
    initCookieBanner();
    initTabs();
    initAnchorLinks();
    initFilters();
  });
})();
