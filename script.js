(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Year
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // Nav: shadow on scroll + mobile menu
  const nav = $('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const toggle = $('#navToggle'), links = $('#navLinks');
  if (toggle && links) {
    const setOpen = (open) => {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
    $$('a', links).forEach(a => a.addEventListener('click', () => setOpen(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  // Reveal on scroll
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // Pre-select service in contact form from CTA links
  const select = $('#serviceSelect');
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    if (!select) return;
    const opt = [...select.options].find(o => o.text === a.dataset.service);
    if (opt) select.value = opt.value;
  }));

  // Use cases
  const cases = [
    { t: 'Real estate', d: 'Agents and brokerages lose deals when leads wait hours for a reply. We make sure every enquiry gets an instant, personal response.',
      l: ['Listing site with AI property search and chat', 'Instant SMS and email follow-up on every lead', 'Automated showing booking and reminders', 'CRM that updates itself after every call'] },
    { t: 'Clinics & wellness', d: 'Front desks are overloaded with calls, bookings and forms. AI handles the routine so staff can focus on patients.',
      l: ['24/7 AI receptionist for booking and FAQs', 'Digital intake forms that fill your system', 'No-show reduction with smart reminders', 'Review requests after each visit'] },
    { t: 'Home services', d: 'Contractors and trades win the job by quoting first. We help you respond faster than anyone else in your area.',
      l: ['Local SEO website with instant quote forms', 'Missed-call text-back and AI call answering', 'Automated quotes, invoices and follow-ups', 'Google review and referral campaigns'] },
    { t: 'Professional services', d: 'Law, accounting and consulting firms spend too many billable hours on admin. We give that time back.',
      l: ['Client portal with secure document upload', 'AI that reads, sorts and summarises documents', 'Outbound campaigns to your ideal clients', 'Automated intake, conflict checks and scheduling'] },
    { t: 'E-commerce', d: 'Online brands need more traffic, higher conversion and less manual ops work as they scale.',
      l: ['High-converting Shopify or custom storefront', 'AI product recommendations and support chat', 'Abandoned cart and win-back automations', 'Inventory, order and reporting workflows'] }
  ];
  const tabs = $$('[data-uc]'), panel = $('#uc-panel');
  const showCase = i => {
    const c = cases[i];
    $('#uc-title').textContent = c.t;
    $('#uc-desc').textContent = c.d;
    $('#uc-list').innerHTML = c.l.map(x => `<li>${x}</li>`).join('');
    tabs.forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => showCase(i));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[n].focus(); showCase(n);
      }
    });
  });
  if (panel) showCase(0);

  // ROI calculator
  const fmt = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
  const num = new Intl.NumberFormat('en-CA');
  const calc = () => {
    const p = +$('#people').value, h = +$('#hours').value, r = +$('#rate').value;
    $('#o-people').textContent = p; $('#o-hours').textContent = h; $('#o-rate').textContent = '$' + r;
    const hours = Math.round(p * h * 48 * 0.6);
    $('#r-hours').textContent = num.format(hours);
    $('#r-money').textContent = fmt.format(hours * r);
  };
  if ($('#roiForm')) { $$('#roiForm input').forEach(i => i.addEventListener('input', calc)); calc(); }

  // Contact form
  // Set FORM_ENDPOINT to a Formspree / Basin / Getform URL to receive submissions directly.
  // While it is empty, the form opens the visitor's email app with the message filled in.
  const FORM_ENDPOINT = '';
  const form = $('#contactForm'), status = $('#formStatus');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach(f => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    status.classList.remove('err');
    if (!ok) { status.textContent = 'Please fill in the highlighted fields.'; status.classList.add('err'); return; }

    const data = Object.fromEntries(new FormData(form));
    if (FORM_ENDPOINT) {
      status.textContent = 'Sending…';
      try {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        if (!res.ok) throw new Error();
        form.reset(); status.textContent = 'Thanks! We\'ll be in touch within one business day.';
      } catch { status.textContent = 'Something went wrong. Please email hello@pixelharbor.ca.'; status.classList.add('err'); }
    } else {
      const body = `Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company || '-'}\nInterested in: ${data.service}\n\n${data.message}`;
      location.href = `mailto:hello@pixelharbor.ca?subject=${encodeURIComponent('New enquiry: ' + data.service)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Opening your email app… If nothing happens, email hello@pixelharbor.ca.';
    }
  });

  // Hero pixel field
  const cv = $('#pixels');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    let w, h, cells, dpr, mouse = { x: -999, y: -999 };
    const S = 26;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = [];
      for (let x = 0; x < w; x += S) for (let y = 0; y < h; y += S)
        cells.push({ x, y, a: Math.random() * .08, t: Math.random() * Math.PI * 2, c: Math.random() > .5 ? '46,230,197' : '122,168,255', s: .3 + Math.random() * .7 });
    };
    const draw = time => {
      ctx.clearRect(0, 0, w, h);
      for (const p of cells) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        const glow = d < 160 ? (1 - d / 160) * .5 : 0;
        const tw = reduceMotion ? 0 : (Math.sin(time / 1400 * p.s + p.t) + 1) * .05;
        const a = p.a + tw + glow;
        if (a < .02) continue;
        ctx.fillStyle = `rgba(${p.c},${a})`;
        ctx.fillRect(p.x + 4, p.y + 4, S - 8, S - 8);
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize', resize);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    cv.parentElement.addEventListener('pointerleave', () => mouse = { x: -999, y: -999 });
    requestAnimationFrame(draw);
  }
})();
