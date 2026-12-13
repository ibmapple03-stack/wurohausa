(() => {
  const EMAIL = 'info@yolawurohausa.com';

  /* ---------- entrances: parts of each section, staggered ---------- */
  const groups = new Map();
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const section = el.closest('section, footer, .band') || document.body;
    if (!groups.has(section)) groups.set(section, []);
    const list = groups.get(section);
    el.style.setProperty('--d', `${Math.min(list.length, 6) * 80}ms`);
    list.push(el);
  });

  const reveal = (el) => el.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach(reveal);
  }
  // fast scrolls and jumps: reveal anything that is on screen or already passed
  let ticking = false;
  const sweep = () => {
    ticking = false;
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) reveal(el);
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
  // never leave content hidden
  window.addEventListener('load', () => setTimeout(() => {
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight) reveal(el);
    });
  }, 1600));

  /* ---------- in-page links glide (unless reduced motion) ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    history.pushState(null, '', a.getAttribute('href'));
  });

  /* ---------- menu on smaller screens ---------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });

  /* ---------- hero: the calabash opens ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.hero__rim, .shutter').forEach(reveal);
  }));

  /* ---------- how a project runs: accordion ---------- */
  const stages = [...document.querySelectorAll('.stage')];
  stages.forEach((stage) => {
    stage.querySelector('.stage__tab').addEventListener('click', () => {
      stages.forEach((s) => {
        const open = s === stage;
        s.classList.toggle('is-open', open);
        s.querySelector('.stage__tab').setAttribute('aria-expanded', String(open));
      });
    });
  });

  /* ---------- find your part ---------- */
  const roles = {
    donor: {
      who: 'An individual donor', short: 'Donors',
      text: "Sponsor a scholarship, a medical outreach or a family in crisis, or give to a restricted project grant that is spent only on the purpose you choose."
    },
    company: {
      who: 'A company', short: 'Companies',
      text: 'Fund a programme through your corporate social responsibility budget, donate equipment or supplies, and bring your staff in as volunteers.'
    },
    diaspora: {
      who: 'Diaspora and alumni', short: 'Diaspora and alumni',
      text: 'Pool your support with others from Wuro Hausa, at home and abroad, to fund a named project, and mentor young people in your own field.'
    },
    professional: {
      who: 'A professional', short: 'Professionals',
      text: 'Give your skills through a technical partnership: training, healthcare, safeguarding, monitoring, research or digital systems.'
    },
    agency: {
      who: 'Government or an agency', short: 'Agencies',
      text: 'Partner with us through schools, health services and public-awareness work on education, health, inclusion, peace and sustainable development.'
    }
  };
  const pillars = {
    education: {
      name: 'Education for All', short: 'Education',
      text: 'In education that means scholarships, uniforms, learning materials, mentoring, literacy and help for vulnerable children to stay in school.'
    },
    health: {
      name: 'Community Health', short: 'Health',
      text: 'In health that means medical outreaches, preventive screening, eye care, referrals, prescribed medicines and health-insurance enrolment.'
    },
    protection: {
      name: 'Social Protection', short: 'Social protection',
      text: 'In social protection that means targeted support for orphans, widows, older persons, persons with disabilities and displaced families.'
    },
    livelihoods: {
      name: 'Livelihoods', short: 'Livelihoods',
      text: 'In livelihoods that means vocational training, enterprise development, financial literacy, cooperatives and market access for young people and women.'
    },
    development: {
      name: 'Community Development', short: 'Community development',
      text: 'In community development that means water, sanitation, environmental action, community facilities, civic engagement and youth volunteering.'
    }
  };

  const state = { role: 'donor', pillar: 'education' };
  const $title = document.getElementById('part-result-title');
  const $role = document.getElementById('part-role');
  const $pillar = document.getElementById('part-pillar');
  const $mail = document.getElementById('part-mail');

  const render = () => {
    const r = roles[state.role];
    const p = pillars[state.pillar];
    $title.textContent = `${r.short} in ${p.short}`;
    $role.textContent = r.text;
    $pillar.textContent = p.text;
    [$title, $role, $pillar].forEach((el) => {
      el.classList.remove('is-swap'); void el.offsetWidth; el.classList.add('is-swap');
    });
    const subject = `Partnership enquiry: ${r.who}, ${p.name}`;
    const body = `Dear Yola Wuro Hausa Development Association,\n\nI am writing as ${r.who.toLowerCase()} interested in supporting ${p.name}.\n\nName:\nOrganisation:\nPhone:\n\nWhat I would like to offer:\n\n`;
    $mail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  document.querySelectorAll('.choice__row').forEach((row) => {
    const group = row.dataset.group;
    row.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      row.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      state[group] = btn.dataset.value;
      render();
    });
  });
  render();

  /* ---------- contact form: compose an email ---------- */
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const subject = `Message from ${d.get('name')}${d.get('organisation') ? `, ${d.get('organisation')}` : ''}`;
    const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}${d.get('organisation') ? `\n${d.get('organisation')}` : ''}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
