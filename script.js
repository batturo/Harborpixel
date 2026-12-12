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

  // Hero chart turns toward the pointer; skipped on touch screens and for reduced motion
  const chart = $('.chart'), hero = $('.hero');
  if (chart && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    const clamp = v => Math.max(-1, Math.min(1, v)).toFixed(3);
    hero.addEventListener('pointermove', e => {
      const r = chart.getBoundingClientRect();
      chart.style.setProperty('--px', clamp((e.clientX - r.left) / r.width * 2 - 1));
      chart.style.setProperty('--py', clamp((e.clientY - r.top) / r.height * 2 - 1));
    });
    hero.addEventListener('pointerleave', () => { chart.style.setProperty('--px', 0); chart.style.setProperty('--py', 0); });
  }

  // Mock-up request form
  // Submissions are sent by FormSubmit (formsubmit.co) to info@harborpixel.ca.
  // The first submission triggers a one-time activation email to that inbox; click its link once.
  // Clear FORM_ENDPOINT to fall back to opening the visitor's email app.
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/info@harborpixel.ca';
  const form = $('#contactForm'), status = $('#formStatus');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach(f => { const bad = !f.value.trim(); f.classList.toggle('invalid', bad); if (bad) ok = false; });
    status.classList.remove('err');
    if (!ok) { status.textContent = 'Please fill in the highlighted fields'; status.classList.add('err'); return; }

    const data = Object.fromEntries(new FormData(form));
    const subject = `Mock-up request: ${data.business}`;
    const viaEmail = () => {
      const body = `Name: ${data.name}\nBusiness: ${data.business}\nWebsite or Facebook: ${data.link}\nEmail or phone: ${data.contact}`;
      location.href = `mailto:info@harborpixel.ca?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Opening your email app to send your request. If nothing happens, email info@harborpixel.ca or call 416-602-0478';
    };
    if (FORM_ENDPOINT) {
      const btn = form.querySelector('button[type="submit"]');
      const payload = new FormData(form);
      payload.set('_subject', subject);
      payload.set('_honey', payload.get('_gotcha') || '');
      payload.delete('_gotcha');
      payload.set('_template', 'table');
      payload.set('_captcha', 'false');
      status.textContent = 'Sending…';
      btn.disabled = true;
      try {
        // FormSubmit sometimes hangs for a minute or more; after 10 s we hand over to the visitor's email app
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: payload, signal: AbortSignal.timeout(10000) });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) === 'false') throw new Error();
        form.reset(); status.textContent = 'Thanks. Your free mock-up is on its way within 48 hours';
      } catch { viaEmail(); }
      btn.disabled = false;
    } else viaEmail();
  });

})();
