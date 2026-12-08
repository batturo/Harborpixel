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

  // Call slots: three upcoming weekday times in Atlantic time (where HarborPixel is), also shown
  // in the visitor's own time when it differs. Each request is confirmed by email with a Zoom link.
  const TZ = 'America/Moncton';
  const HOURS = [10, 14, 11]; // 10:00, 14:00, 11:00 Atlantic, one slot per day
  const CLOSED = ['2026-12-24', '2026-12-25', '2026-12-28', '2026-12-31', '2027-01-01', '2027-02-15', '2027-03-26',
    '2027-05-24', '2027-07-01', '2027-08-02', '2027-09-06', '2027-10-11', '2027-11-11', '2027-12-24', '2027-12-27'];
  const parts = (d, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(d).filter(p => p.type !== 'literal').map(p => [p.type, +p.value]));
  const atZone = (y, m, d, h) => { // the moment it is y-m-d h:00 in TZ
    const guess = Date.UTC(y, m - 1, d, h);
    const w = parts(new Date(guess), TZ);
    return new Date(guess - (Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute) - guess));
  };
  const slotList = $('#slotList');
  if (slotList) {
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const now = new Date(), t = parts(now, TZ);
    const fmtDay = d => d.toLocaleDateString('en-CA', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric' });
    const fmtTime = (d, tz) => d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' });
    const slots = [];
    let day = Date.UTC(t.year, t.month - 1, t.day);
    while (slots.length < 3) {
      day += 864e5; // from tomorrow on, so there is time to confirm
      const c = new Date(day), dow = c.getUTCDay(), iso = c.toISOString().slice(0, 10);
      if (dow === 0 || dow === 6 || CLOSED.includes(iso)) continue;
      const at = atZone(c.getUTCFullYear(), c.getUTCMonth() + 1, c.getUTCDate(), HOURS[slots.length]);
      if (at - now >= 16 * 36e5) slots.push(at);
    }
    slotList.innerHTML = slots.map(d => {
      const local = fmtTime(d, here), atl = fmtTime(d, TZ);
      const sameDay = d.toLocaleDateString('en-CA', { timeZone: here }) === d.toLocaleDateString('en-CA', { timeZone: TZ });
      const note = local === atl && sameDay ? '' : `<span class="slot__local">${local} your time</span>`;
      return `<label class="slot"><input type="radio" name="slot" value="${fmtDay(d)}, ${atl} Atlantic (${d.toISOString()})">` +
        `<span class="slot__box"><span class="slot__day">${fmtDay(d)}</span><span class="slot__time">${atl}</span>${note}</span></label>`;
    }).join('');
    const suggest = $('#slotSuggest');
    $$('input[name="slot"]').forEach(r => r.addEventListener('change', () => {
      suggest.hidden = !$('#slotOther').checked;
      $('#slots').classList.remove('invalid');
      if (!suggest.hidden) suggest.querySelector('input').focus();
    }));
  }

  // Contact form
  // Submissions are sent by FormSubmit (formsubmit.co) to info@harborpixel.ca.
  // The first submission triggers a one-time activation email to that inbox; click its link once.
  // Clear FORM_ENDPOINT to fall back to opening the visitor's email app.
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/info@harborpixel.ca';
  const form = $('#contactForm'), status = $('#formStatus');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach(f => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (slotList && !form.querySelector('input[name="slot"]:checked')) { $('#slots').classList.add('invalid'); ok = false; }
    status.classList.remove('err');
    if (!ok) { status.textContent = 'Please fill in the highlighted fields and pick a time'; status.classList.add('err'); return; }

    const data = Object.fromEntries(new FormData(form));
    const when = !data.slot ? '-' : data.slot === 'other' ? `None of the offered times. Suggested: ${data.suggested_time || '-'}` : data.slot;
    const short = data.slot === 'other' ? 'new time suggested' : (data.slot || '').replace(/ \(.*\)$/, '');
    if (FORM_ENDPOINT) {
      const btn = form.querySelector('button[type="submit"]');
      const payload = new FormData(form);
      payload.set('_subject', `Strategy call request: ${short} from ${data.name}`);
      payload.set('preferred_time', when);
      payload.set('_honey', payload.get('_gotcha') || '');
      payload.delete('_gotcha');
      payload.delete('slot');
      payload.set('_template', 'table');
      payload.set('_captcha', 'false');
      status.textContent = 'Sending…';
      btn.disabled = true;
      try {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: payload });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) === 'false') throw new Error();
        form.reset(); $('#slotSuggest').hidden = true; status.textContent = 'Thanks. We\'ll confirm your time by email with a Zoom link';
      } catch { status.textContent = 'Something went wrong. Please try again in a moment'; status.classList.add('err'); }
      btn.disabled = false;
    } else {
      const body = `Preferred time: ${when}\nName: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company || '-'}\nInterested in: ${data.service}\n\n${data.message}`;
      location.href = `mailto:info@harborpixel.ca?subject=${encodeURIComponent('Strategy call request: ' + short)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Opening your email app. If nothing happens, email info@harborpixel.ca';
    }
  });

})();
