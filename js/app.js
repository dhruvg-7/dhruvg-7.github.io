(function () {
  const state = {
    data: null,
    observer: null,
    scrollSpy: null,
  };

  const prefersLight = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

  const setTheme = (theme) => {
    const nextTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', nextTheme);
    const toggle = document.querySelector('.theme-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(nextTheme === 'dark'));
      const text = toggle.querySelector('.theme-toggle__text');
      if (text) text.textContent = nextTheme === 'dark' ? 'Dark' : 'Light';
      const icon = toggle.querySelector('.theme-toggle__icon');
      if (icon) icon.textContent = nextTheme === 'dark' ? '☾' : '◐';
    }
    localStorage.setItem('portfolio-theme', nextTheme);
  };

  const initTheme = () => {
    const storedTheme = localStorage.getItem('portfolio-theme');
    setTheme(storedTheme || (prefersLight() ? 'dark' : 'light'));
  };

  const resolveJsonPath = () => {
    // 1. Explicit global override (set by dedicated HTML entry points like product.html)
    if (window.PORTFOLIO_DATA_PATH) {
      return window.PORTFOLIO_DATA_PATH;
    }

    // 2. Query param support: ?profile=product → data/product_portfolio.json
    const params = new URLSearchParams(window.location.search);
    const profile = params.get('profile');
    if (profile && /^[a-zA-Z0-9_-]+$/.test(profile)) {
      return `data/${profile}_portfolio.json`;
    }

    // 3. Path-based route support: /product or /product.html → data/product_portfolio.json
    const pathname = window.location.pathname;
    const pathMatch = pathname.match(/\/([a-zA-Z0-9_-]+)(?:\.html)?$/);
    if (pathMatch && pathMatch[1] && pathMatch[1] !== 'index') {
      return `data/${pathMatch[1]}_portfolio.json`;
    }

    // Default fallback
    return 'data/portfolio.json';
  };

  const loadJson = async () => {
    const jsonPath = resolveJsonPath();
    const response = await fetch(jsonPath, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to load ${jsonPath} (${response.status})`);
    }
    return response.json();
  };

  const setSeo = (data) => {
    const person = data.person || {};
    const site = data.site || {};
    const title = site?.seo?.title || person.name || 'Portfolio';
    const description = site?.seo?.description || person.summary || '';

    document.title = title;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && description) metaDescription.setAttribute('content', description);

    const canonical = site?.seo?.canonicalUrl;
    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonical;
    }

    const ogTitle = document.querySelector('meta[property="og:title"]') || (() => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:title');
      document.head.appendChild(meta);
      return meta;
    })();
    ogTitle.setAttribute('content', title);

    const ogDescription = document.querySelector('meta[property="og:description"]') || (() => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:description');
      document.head.appendChild(meta);
      return meta;
    })();
    ogDescription.setAttribute('content', description);

    const ld = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: person.name || '',
      jobTitle: person.headline || '',
      description: person.summary || description || '',
      email: person.contact?.email || data.contact?.email || undefined,
      telephone: person.contact?.phone || data.contact?.phone || undefined,
      url: site?.seo?.canonicalUrl || undefined,
      sameAs: Array.isArray(person.links) ? person.links.map((item) => item.url).filter(Boolean) : [],
    };

    let script = document.getElementById('portfolio-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'portfolio-jsonld';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ld, null, 2);
  };

  const initMobileNav = () => {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.site-nav');
    const body = document.body;
    if (!toggle || !nav) return;

    const closeNav = () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('nav-open');
    };

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      body.classList.toggle('nav-open', open);
    });

    nav.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('is-open')) return;
      const target = event.target;
      if (target instanceof Node && !nav.contains(target) && target !== toggle && !toggle.contains(target)) {
        closeNav();
      }
    });
  };

  const initThemeToggle = () => {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  };

  const initRevealAnimations = () => {
    const nodes = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    state.observer = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: '200px 0px 200px 0px',
    });

    nodes.forEach((node) => state.observer.observe(node));
  };

  const initLazyImages = () => {
    const images = document.querySelectorAll('img.lazy-fade');
    images.forEach((img) => {
      if (img.complete) {
        img.classList.add('is-loaded');
      } else {
        img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      }
    });
  };

  const initScrollSpy = () => {
    const links = Array.from(document.querySelectorAll('[data-nav-link]'));
    const sections = Array.from(document.querySelectorAll('section[data-section]'));
    if (!sections.length || !links.length) return;

    const setActive = (id) => {
      links.forEach((link) => {
        const active = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', active);
      });
    };

    if (!('IntersectionObserver' in window)) {
      setActive(sections[0].id);
      return;
    }

    state.scrollSpy = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, {
      rootMargin: '-35% 0px -55% 0px',
      threshold: [0.1, 0.2, 0.3, 0.4, 0.5],
    });

    sections.forEach((section) => state.scrollSpy.observe(section));
  };

  const initAnchors = () => {
    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const anchor = target.closest('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const element = document.querySelector(id);
      if (!element) return;
      event.preventDefault();
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const init = async () => {
    initTheme();
    initThemeToggle();
    initMobileNav();
    initAnchors();

    try {
      const data = await loadJson();
      state.data = data;
      window.PortfolioRenderers.renderPage(data);
      setSeo(data);
      initRevealAnimations();
      initLazyImages();
      initScrollSpy();
    } catch (error) {
      const app = document.getElementById('app');
      if (app) {
        app.innerHTML = '<section class="section"><div class="section__inner"><div class="generic-card"><h1 class="section__title">Portfolio failed to load</h1><p class="section__description">Check that data/portfolio.json is valid and served from the same origin.</p></div></div></section>';
      }
      console.error(error);
    }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
