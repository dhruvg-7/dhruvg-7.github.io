(function () {
  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const formatDate = (value) => {
    if (!value || value === 'present') return 'Present';
    const date = new Date(`${value}-01T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(date);
  };

  const formatDateRange = (startDate, endDate) => `${formatDate(startDate)} — ${formatDate(endDate || 'present')}`;

  const renderTagList = (items = []) => {
    if (!Array.isArray(items) || !items.length) return '';
    return `<ul class="tag-list">${items.map((item) => `<li class="tag">${escapeHtml(item)}</li>`).join('')}</ul>`;
  };

  const renderButton = (button, variant = 'secondary') => {
    if (!button || (!button.label && !button.href && !button.target)) return '';
    const href = button.href || button.target || '#';
    const isExternal = button.external || /^https?:\/\//i.test(href);
    const isDownload = Boolean(button.download);
    const attrs = [
      `href="${escapeHtml(href)}"`,
      isExternal ? 'target="_blank" rel="noreferrer noopener"' : '',
      isDownload ? 'download' : '',
    ].filter(Boolean).join(' ');
    return `<a class="button button--${variant}" ${attrs}>${escapeHtml(button.label || 'Open')}</a>`;
  };

  const renderMetric = (metric) => {
    if (!metric) return '';
    return `<article class="metric reveal">
      <span class="metric__value">${escapeHtml(metric.value || '')}</span>
      <span class="metric__label">${escapeHtml(metric.label || '')}</span>
    </article>`;
  };

  const renderHero = (data) => {
    if (!data) return '';
    const highlights = Array.isArray(data.highlights) ? data.highlights : [];
    const actions = Array.isArray(data.ctas) ? data.ctas : [];
    const hasContent = Boolean(data.eyebrow || data.title || data.subtitle || highlights.length || actions.length);
    if (!hasContent) return '';
    const chips = highlights.length ? highlights.map((item) => `<div class="chip"><span class="chip__label">Highlight</span><span class="chip__value">${escapeHtml(item)}</span></div>`).join('') : '';

    const portraitUrl = data.portraitUrl || data.personImage || '';
    const hasPortrait = Boolean(portraitUrl);

    return `<section class="section hero" id="hero" data-section="hero">
      <div class="section__inner">
        <div class="hero__card reveal ${hasPortrait ? '' : 'hero__card--no-portrait'}">
          <div class="hero__content">
            ${data.eyebrow ? `<span class="hero__eyebrow">${escapeHtml(data.eyebrow)}</span>` : ''}
            ${data.title ? `<h1 class="hero__title">${escapeHtml(data.title)}</h1>` : ''}
            ${data.subtitle ? `<p class="hero__subtitle">${escapeHtml(data.subtitle)}</p>` : ''}
            <div class="hero__actions">
              ${actions.map((button, index) => renderButton(button, index === 0 ? 'primary' : 'secondary')).join('')}
            </div>
            ${chips ? `<div class="hero__chips">${chips}</div>` : ''}
          </div>
          ${portraitUrl ? `<div class="hero__meta">
            <div class="hero__portrait" aria-hidden="false">
              <div class="hero__portrait-inner">
                <img class="lazy-fade" src="${escapeHtml(portraitUrl)}" alt="${escapeHtml(data.portraitAlt || (data.title ? data.title + ' portrait' : 'Portrait'))}" loading="lazy" decoding="async">
              </div>
            </div>
          </div>` : ''}
        </div>
      </div>
    </section>`;
  };

  const renderMetrics = (items) => {
    if (!Array.isArray(items) || !items.length) return '';
    return `<section class="section" id="metrics" data-section="metrics">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Impact</span>
            <h2 class="section__title">Measurable outcomes</h2>
          </div>
        </div>
        <div class="metric-grid">${items.map(renderMetric).join('')}</div>
      </div>
    </section>`;
  };

  const renderProject = (project) => {
    if (!project) return '';
    const technologies = Array.isArray(project.technologies) ? project.technologies : [];
    const metrics = Array.isArray(project.metrics) ? project.metrics : [];
    const links = Array.isArray(project.links) ? project.links : [];
    const architecture = project.architectureImage ? `<img class="lazy-fade" src="${escapeHtml(project.architectureImage)}" alt="${escapeHtml(project.architectureAlt || `${project.title || 'Project'} architecture`)}" loading="lazy" decoding="async">` : '';

    return `<article class="project-card reveal">
      <div class="project-card__top">
        <div>
          ${project.title ? `<h3 class="project-card__title">${escapeHtml(project.title)}</h3>` : ''}
          ${project.description ? `<p class="project-card__description">${escapeHtml(project.description)}</p>` : ''}
        </div>
      </div>
      ${metrics.length ? `<div class="project-card__metrics">${metrics.map((metric) => `<div class="project-card__metric">${escapeHtml(metric)}</div>`).join('')}</div>` : ''}
      ${technologies.length ? `<div class="project-card__meta">${renderTagList(technologies)}</div>` : ''}
      ${links.length ? `<div class="project-card__links">${links.map((link) => renderButton({ label: link.label, href: link.url, external: true }, 'ghost')).join('')}</div>` : ''}
      ${architecture ? `<div class="project-card__architecture">${architecture}</div>` : ''}
    </article>`;
  };

  const renderProjects = (items) => {
    if (!Array.isArray(items) || !items.length) return '';
    return `<section class="section" id="projects" data-section="projects">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Projects</span>
            <h2 class="section__title">Things I&apos;ve built</h2>
          </div>
        </div>
        <div class="project-grid">${items.map(renderProject).join('')}</div>
      </div>
    </section>`;
  };

  const renderExperienceItem = (item) => {
    if (!item) return '';
    const bullets = Array.isArray(item.highlights) ? item.highlights : [];
    const technologies = Array.isArray(item.technologies) ? item.technologies : [];

    return `<article class="timeline-card reveal">
      <div class="timeline-card__top">
        <div>
          ${item.company ? `<p class="timeline-card__company">${escapeHtml(item.company)}</p>` : ''}
          ${item.role ? `<h3 class="timeline-card__role">${escapeHtml(item.role)}</h3>` : ''}
        </div>
        ${item.startDate || item.endDate ? `<span class="timeline-card__date">${escapeHtml(formatDateRange(item.startDate, item.endDate))}</span>` : ''}
      </div>
      ${item.location ? `<p class="timeline-card__summary">${escapeHtml(item.location)}</p>` : ''}
      ${item.summary ? `<p class="timeline-card__summary">${escapeHtml(item.summary)}</p>` : ''}
      ${bullets.length ? `<ul class="timeline-card__bullets">${bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul>` : ''}
      ${technologies.length ? `<div class="timeline-card__stack">${renderTagList(technologies)}</div>` : ''}
    </article>`;
  };

  const renderExperience = (items) => {
    if (!Array.isArray(items) || !items.length) return '';
    return `<section class="section" id="experience" data-section="experience">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Experience</span>
            <h2 class="section__title">Timeline</h2>
          </div>
        </div>
        <div class="timeline">${items.map(renderExperienceItem).join('')}</div>
      </div>
    </section>`;
  };

  const renderSkills = (skills) => {
    if (!skills || typeof skills !== 'object') return '';
    const groups = Object.entries(skills).filter(([, values]) => Array.isArray(values) && values.length);
    if (!groups.length) return '';
    return `<section class="section" id="skills" data-section="skills">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Skills</span>
            <h2 class="section__title">Grouped expertise</h2>
          </div>
        </div>
        <div class="skill-groups">
          ${groups.map(([category, values]) => `<article class="skill-group reveal">
            <h3 class="skill-group__title">${escapeHtml(category)}</h3>
            ${renderTagList(values)}
          </article>`).join('')}
        </div>
      </div>
    </section>`;
  };

  const renderLeadership = (items) => {
    if (!Array.isArray(items) || !items.length) return '';
    return `<section class="section" id="leadership" data-section="leadership">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Leadership</span>
            <h2 class="section__title">Mentoring, interviews, community</h2>
          </div>
        </div>
        <div class="leadership-grid">
          ${items.map((item) => `<article class="leadership-card reveal">
            ${item.type ? `<span class="leadership-card__badge">${escapeHtml(item.type)}</span>` : ''}
            ${item.title ? `<h3 class="leadership-card__title">${escapeHtml(item.title)}</h3>` : ''}
            ${item.summary ? `<p class="leadership-card__summary">${escapeHtml(item.summary)}</p>` : ''}
          </article>`).join('')}
        </div>
      </div>
    </section>`;
  };

  const renderEducation = (items) => {
    if (!Array.isArray(items) || !items.length) return '';
    return `<section class="section" id="education" data-section="education">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Education</span>
            <h2 class="section__title">Academic foundation</h2>
          </div>
        </div>
        <div class="content-grid">
          ${items.map((item) => `<article class="education-card reveal">
            ${item.school ? `<h3 class="education-card__title">${escapeHtml(item.school)}</h3>` : ''}
            ${item.degree ? `<p class="education-card__summary">${escapeHtml(item.degree)}</p>` : ''}
            <div class="education-card__meta">
              ${item.startDate || item.endDate ? `<span class="tag">${escapeHtml(formatDateRange(item.startDate, item.endDate))}</span>` : ''}
              ${item.gpa ? `<span class="tag">CGPA ${escapeHtml(item.gpa)}</span>` : ''}
            </div>
          </article>`).join('')}
        </div>
      </div>
    </section>`;
  };

  const renderContact = (contact) => {
    if (!contact || typeof contact !== 'object') return '';
    const socials = Array.isArray(contact.socials) ? contact.socials : [];
    const buttons = Array.isArray(contact.ctas) ? contact.ctas : [];
    const details = [];
    if (contact.email) details.push({ label: 'Email', value: contact.email, href: `mailto:${contact.email}` });
    if (contact.phone) details.push({ label: 'Phone', value: contact.phone, href: `tel:${String(contact.phone).replace(/[^\d+]/g, '')}` });
    if (contact.location) details.push({ label: 'Location', value: contact.location, href: null });
    if (!details.length && !socials.length && !buttons.length) return '';

    return `<section class="section" id="contact" data-section="contact">
      <div class="section__inner">
        <div class="section__header reveal">
          <div>
            <span class="section__eyebrow">Contact</span>
            <h2 class="section__title">Let&apos;s build something useful</h2>
          </div>
        </div>
        <div class="contact-grid">
          <article class="contact-card reveal">
            <h3 class="contact-card__title">Reach out</h3>
            ${details.map((item) => `<div class="contact-card__item">
              <strong>${escapeHtml(item.label)}:</strong>
              ${item.href ? `<a class="link" href="${escapeHtml(item.href)}">${escapeHtml(item.value)}</a>` : `<span>${escapeHtml(item.value)}</span>`}
            </div>`).join('')}
            <div class="contact-card__links">
              ${buttons.map((button, index) => renderButton(button, index === 0 ? 'primary' : 'secondary')).join('')}
            </div>
          </article>
          ${socials.length ? `<article class="contact-card reveal">
            <h3 class="contact-card__title">Social links</h3>
            ${socials.map((link) => `<div class="contact-card__item"><a class="link" href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer noopener">${escapeHtml(link.label || link.url)}</a></div>`).join('')}
          </article>` : ''}
        </div>
      </div>
    </section>`;
  };

  const renderFooter = (data) => {
    const person = data?.person || {};
    const socials = Array.isArray(data?.contact?.socials) ? data.contact.socials : [];

    const socialLinks = socials.length ? `<div class="footer-links">${socials.map((item) => `<a class="link" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer noopener">${escapeHtml(item.label)}</a>`).join(' • ')}</div>` : '';

    const copyright = `
      <div style="padding:18px 0; color:var(--text-soft); font-size:0.92rem;">
        &copy; ${new Date().getFullYear()} ${escapeHtml(person.name || '')}. All rights reserved.
      </div>`;

    return `<div class="site-footer__meta">${socialLinks}${copyright}</div>`;
  };

  const buildNavItems = (data) => {
    const order = [
      ['hero', 'Hero'],
      ['metrics', 'Impact'],
      ['projects', 'Projects'],
      ['experience', 'Experience'],
      ['skills', 'Skills'],
      ['leadership', 'Leadership'],
      ['education', 'Education'],
      ['contact', 'Contact'],
    ];

    return order.filter(([key]) => {
      const value = data?.[key];
      return Array.isArray(value) ? value.length : Boolean(value);
    }).map(([key, label]) => ({ key, label }));
  };

  const renderPage = (data) => {
    const app = document.getElementById('app');
    const nav = document.querySelector('[data-slot="nav"]');
    const brand = document.querySelector('[data-slot="brand"]');
    const footer = document.querySelector('[data-slot="footer"]');

    if (!app) return;

    const person = data.person || {};
    const hero = data.hero || {};
    const navItems = buildNavItems(data);

    if (brand && person.name) brand.textContent = person.name;

    if (nav) {
      nav.innerHTML = navItems.map((item) => `<li><a class="site-nav__link" href="#${item.key}" data-nav-link="${item.key}">${escapeHtml(item.label)}</a></li>`).join('');
    }

    app.innerHTML = [
      renderHero({
        ...hero,
        eyebrow: hero.eyebrow || person.headline,
        subtitle: hero.subtitle || person.summary,
        ctas: hero.ctas || data.contact?.ctas || [],
        highlights: hero.highlights || [],
        portraitUrl: hero.portraitUrl || person.image || person.portraitUrl || '',
        portraitAlt: hero.portraitAlt || person.name || '',
      }),
      renderMetrics(data.metrics),
      renderProjects(data.projects),
      renderExperience(data.experience),
      renderSkills(data.skills),
      renderLeadership(data.leadership),
      renderEducation(data.education),
      renderContact(data.contact),
    ].filter(Boolean).join('');

    if (footer) footer.innerHTML = renderFooter(data);
  };

  window.PortfolioRenderers = {
    renderPage,
    escapeHtml,
    formatDate,
    formatDateRange,
  };
})();
