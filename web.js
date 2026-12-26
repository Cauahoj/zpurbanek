/* Chování webu: formulář a mobilní menu. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Odkazy „Poptat: …“ začnou text poptávky za návštěvníka, jen když ještě nic nenapsal ── */
  const msg = $('#tf-msg');
  let auto = '';
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    if (msg.value.trim() && msg.value !== auto) return;
    auto = msg.value = a.dataset.service + ': ';
  }));

  /* ── Formulář: kontrola polí, pak běžné odeslání přes FormSubmit ── */
  const form = $('#tabule'), btn = $('button[type=submit]', form), label = btn.textContent;
  form.noValidate = true;
  const rules = {
    'tf-msg': v => v.trim().length >= 5 || 'Napište pár slov, co je potřeba udělat.',
    'tf-name': v => v.trim().length >= 2 || 'Napište své jméno.',
    'tf-phone': v => (/^[\d\s+()/.-]+$/.test(v.trim()) && v.replace(/\D/g, '').length >= 9) || 'Napište telefon, aspoň 9\u00a0číslic.'
  };
  const check = (id) => {
    const el = $('#' + id), r = rules[id](el.value), ok = r === true, err = $(`[data-err="${id}"]`);
    err.id = id + '-err'; el.setAttribute('aria-describedby', err.id);
    el.setAttribute('aria-invalid', !ok); err.textContent = ok ? '' : r;
    return ok;
  };
  Object.keys(rules).forEach(id => $('#' + id).addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(id); }));
  form.addEventListener('submit', (e) => {
    const bad = Object.keys(rules).filter(id => !check(id));
    if (bad.length) { e.preventDefault(); $('#' + bad[0]).focus(); return; }
    if (['localhost', '127.0.0.1'].includes(location.hostname)) { // zkouška na počítači nesmí poslat e-mail panu Urbánkovi
      e.preventDefault(); location.href = 'dekujeme.html'; return;
    }
    btn.disabled = true; btn.textContent = 'Odesílám…';
  });
  addEventListener('pageshow', () => { btn.disabled = false; btn.textContent = label; });

  /* ── Najíždění částí při scrollu (stejné časování jako na původním webu) ── */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      el.classList.add('in');
      setTimeout(() => { // po dojetí uklidit, ať zůstanou jen vlastní přechody prvku
        el.removeAttribute('data-reveal'); el.classList.remove('in'); el.style.transitionDelay = '';
      }, 900 + (parseFloat(el.style.transitionDelay) || 0));
    }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    const reveal = (sel, type = '', delay = () => 0) => $$(sel).forEach(el => {
      el.setAttribute('data-reveal', type);
      el.style.transitionDelay = delay([...el.parentElement.children].indexOf(el)) + 'ms';
      io.observe(el);
    });
    const step = i => i * 80;
    // nadpisy a texty
    reveal('.sec-head, .who, #sluzby .wrap > h2, .ba__head, .hs-head, .band__eyebrow, .band h2, .band__cta, .about h2, .about .rating, .about .rating + p, .kontakt h2, .kontakt .lead');
    // seznamy: položky jedna po druhé
    reveal('.svc__item, .obce > div, .steps li, .band__list li, .kinfo li', '', step);
    reveal('.about dl > *', '', i => (i % 2) * 80); // popisek a hned za ním hodnota
    // fotky a formulář
    reveal('.svc__photo, .portrait--photo', 'scale');
    reveal('.ba__pair figure', 'scale', i => i * 160);
    reveal('.hs-view, #tabule');
  }

  /* ── Mobilní menu ── */
  const burger = $('#burger'), mnav = $('#mnav');
  if (burger && mnav) {
    burger.addEventListener('click', () => {
      const o = !mnav.classList.contains('open'); mnav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o);
    });
    $$('a', mnav).forEach(a => a.addEventListener('click', () => { mnav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  }

  window.UB = { $, $$, reduce, clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)) };
})();
