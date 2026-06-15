// ── RENDER ────────────────────────────────────────────────────────────────
function get(key, lang) {
  return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : ''), content[lang]);
}

function render(lang) {
  const c = content[lang];

  // Meta
  document.documentElement.lang   = c.meta.lang;
  document.title                   = c.meta.title;
  document.querySelector('meta[name="description"]').content = c.meta.description;

  // data-key elements (simple text)
  document.querySelectorAll('[data-key]').forEach(el => {
    const val = get(el.dataset.key, lang);
    if (typeof val === 'string') el.textContent = val;
  });

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Hero stats
  document.getElementById('hero-stats').innerHTML = c.hero.stats.map(s => `
    <div>
      <div class="stat-num">${s.num}</div>
      <div class="stat-label">${s.label}</div>
    </div>`).join('');

  // About body paragraphs
  document.getElementById('about-body').innerHTML =
    c.about.body.map(p => `<p>${p}</p>`).join('');

  // About specs
  document.getElementById('about-specs').innerHTML =
    c.about.specs.map(s => `
      <div class="spec-row">
        <span class="spec-key">${s.key}</span>
        <span class="spec-val">${s.val}</span>
      </div>`).join('');

  // Services grid
  document.getElementById('services-grid').innerHTML =
    c.services.items.map((s, i) => `
      <div class="service-card glass fade-in">
        <span class="service-icon">${String(i + 1).padStart(2, '0')}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
      </div>`).join('');

  // Projects grid
  document.getElementById('projects-grid').innerHTML =
    c.projects.items.map((p, i) => `
      <div class="project-card glass fade-in">
        <div class="project-thumb"><span class="project-num">${String(i + 1).padStart(2, '0')}</span></div>
        <div class="project-body">
          <p class="project-tag">${p.tag}</p>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
        </div>
      </div>`).join('');

  // Contact title (has line break)
  document.getElementById('contact-title').innerHTML =
    c.contact.title.replace('\n', '<br>');

  // Form placeholders
  document.getElementById('fname').placeholder  = c.contact.form.namePh;
  document.getElementById('femail').placeholder = c.contact.form.emailPh;
  document.getElementById('fmsg').placeholder   = c.contact.form.msgPh;

  // Re-observe fade-in elements
  document.querySelectorAll('.fade-in').forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    observer.observe(el);
  });

  // Lang toggle label
  document.getElementById('lang-toggle').textContent = lang === 'es' ? 'EN' : 'ES';
}

// ── SCROLL FADE ───────────────────────────────────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity   = '1';
      e.target.style.transform = 'translateY(0)';
      e.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    }
  });
}, { threshold: 0.1 });

// ── NAV SCROLL ────────────────────────────────────────────────────────────
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  nav.style.background = window.scrollY > 40
    ? 'rgba(6,11,24,0.97)'
    : 'rgba(6,11,24,0.85)';
});

// ── LANG TOGGLE ───────────────────────────────────────────────────────────
let currentLang = LANG;

document.getElementById('lang-toggle').addEventListener('click', () => {
  currentLang = currentLang === 'es' ? 'en' : 'es';
  window.__lang = currentLang;
  render(currentLang);
});

// ── CONTACT FORM ──────────────────────────────────────────────────────────
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  btn.textContent = content[currentLang].contact.form.submitted + ' ✓';
  btn.disabled = true;
});

// ── INIT ──────────────────────────────────────────────────────────────────
window.__lang = currentLang;
render(currentLang);
