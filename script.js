(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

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
    { t: 'Clinics and wellness', d: 'Front desks are overloaded with calls, bookings and forms. AI handles the routine so staff can focus on patients.',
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
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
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
  // FORM_ENDPOINT is the Formspree form URL (https://formspree.io/f/<id>); submissions go to the
  // email on that Formspree form. While it is empty, the form opens the visitor's email app instead.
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
    if (!ok) { status.textContent = 'Please fill in the highlighted fields'; status.classList.add('err'); return; }

    const data = Object.fromEntries(new FormData(form));
    if (FORM_ENDPOINT) {
      const btn = form.querySelector('button[type="submit"]');
      const payload = new FormData(form);
      payload.set('_subject', `New enquiry: ${data.service} from ${data.name}`);
      status.textContent = 'Sending…';
      btn.disabled = true;
      try {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: payload });
        if (!res.ok) throw new Error();
        form.reset(); status.textContent = 'Thanks. We\'ll reply within one business day';
      } catch { status.textContent = 'Something went wrong. Please try again in a moment'; status.classList.add('err'); }
      btn.disabled = false;
    } else {
      const body = `Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company || '-'}\nInterested in: ${data.service}\n\n${data.message}`;
      location.href = `mailto:hello@pixelharbor.ca?subject=${encodeURIComponent('New enquiry: ' + data.service)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Opening your email app. If nothing happens, email hello@pixelharbor.ca';
    }
  });

})();
