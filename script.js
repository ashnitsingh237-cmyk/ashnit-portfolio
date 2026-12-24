(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  $('#year').textContent = new Date().getFullYear();

  /* Toast */
  const toast = $('#toast');
  let tt;
  const notify = msg => {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  /* Project links: stay inactive until real URLs are added in index.html */
  $$('[data-pending]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); notify('Link coming soon. Add the real URL in index.html.');
  }));

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Typing roles */
  const roles = ['CSE Student', 'Web Developer', 'Aspiring Software Developer'];
  const typed = $('#typed');
  if (reduce) typed.textContent = roles[0];
  else {
    let r = 0, c = 0, del = false;
    (function tick() {
      const w = roles[r];
      typed.textContent = w.slice(0, c);
      if (!del && c === w.length) { del = true; return setTimeout(tick, 1400); }
      if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 40 : 85);
    })();
  }

  /* Without GSAP or with reduced motion: show everything and stop */
  const hideLoader = () => $('#loader').remove();
  if (!hasGsap || reduce) { hideLoader(); smoothAnchors(false); return; }

  gsap.registerPlugin(ScrollTrigger);

  /* Entrance: loader wipe, then hero lines, photo and buttons */
  gsap.set('h1 .line > span', { yPercent: 110 });
  gsap.set(['.hello', '.sub', '.roles', '.intro', '.cta > *', '.social a', '.nav'], { autoAlpha: 0, y: 20 });
  gsap.set('.hero-photo', { autoAlpha: 0, scale: .9 });

  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .to('#loader span', { scale: 1.3, autoAlpha: 0, duration: .6, delay: .2, ease: 'power2.in' })
    .to('#loader', { yPercent: -100, duration: .8, ease: 'power4.inOut', onComplete: hideLoader })
    .to('.nav', { autoAlpha: 1, y: 0, duration: .8 }, '-=.3')
    .to('.hello', { autoAlpha: 1, y: 0, duration: .7 }, '-=.6')
    .to('h1 .line > span', { yPercent: 0, duration: 1.1, stagger: .12 }, '-=.5')
    .to(['.sub', '.roles', '.intro'], { autoAlpha: 1, y: 0, duration: .8, stagger: .1 }, '-=.7')
    .to('.hero-photo', { autoAlpha: 1, scale: 1, duration: 1.2 }, '-=1.1')
    .to(['.cta > *', '.social a'], { autoAlpha: 1, y: 0, duration: .7, stagger: .08 }, '-=.8');

  /* Scroll reveals */
  $$('.reveal').forEach(el => gsap.from(el, {
    y: 50, autoAlpha: 0, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true }
  }));
  ScrollTrigger.batch('.proj', {
    start: 'top 90%', once: true,
    onEnter: b => gsap.from(b, { y: 70, autoAlpha: 0, duration: .9, stagger: .15, ease: 'power3.out', overwrite: true })
  });
  gsap.from('.skill li', { scale: .6, autoAlpha: 0, duration: .5, stagger: .04, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.skill-grid', start: 'top 80%', once: true } });

  /* Parallax */
  gsap.to('.g1', { y: 200, ease: 'none', scrollTrigger: { scrub: 1, start: 0, end: 'max' } });
  gsap.to('.hero-photo', { y: -50, ease: 'none', scrollTrigger: { trigger: '.hero', scrub: 1, start: 'top top', end: 'bottom top' } });
  $$('.shot i').forEach(i => gsap.fromTo(i, { y: -14 }, { y: 14, ease: 'none',
    scrollTrigger: { trigger: i.parentElement, scrub: 1, start: 'top bottom', end: 'bottom top' } }));

  /* Magnetic buttons (fine pointers only) */
  if (matchMedia('(pointer: fine)').matches) $$('.magnetic').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('mouseleave', () => { x(0); y(0); });
  });

  /* Active nav link */
  $$('main section[id]').forEach(s => ScrollTrigger.create({
    trigger: s, start: 'top 45%', end: 'bottom 45%',
    onToggle: self => self.isActive && $$('#menu a').forEach(a => a.classList.toggle('on', a.hash === '#' + s.id))
  }));

  smoothAnchors(true);

  /* Smooth anchor scrolling with a quick fade-through between sections */
  function smoothAnchors(animated) {
    $$('a[href^="#"]:not([data-pending])').forEach(a => a.addEventListener('click', e => {
      const t = a.hash.length > 1 && $(a.hash);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: animated ? 'smooth' : 'auto', block: 'start' });
      history.pushState(null, '', a.hash);
    }));
  }

  /* placed after return paths so the form always works */
})();

/* Contact form validation: opens the visitor's email app with the message prefilled */
(() => {
  const form = document.getElementById('form'); if (!form) return;
  const status = document.getElementById('formStatus');
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email address.',
    subject: v => v.trim().length >= 3 || 'Enter a subject.',
    message: v => v.trim().length >= 10 || 'Write at least 10 characters.'
  };
  const check = f => {
    const res = rules[f.name](f.value), ok = res === true;
    f.classList.toggle('invalid', !ok); f.setAttribute('aria-invalid', !ok);
    f.parentElement.querySelector('.err').textContent = ok ? '' : res;
    return ok;
  };
  const fields = [...form.querySelectorAll('input,textarea')];
  fields.forEach(f => f.addEventListener('blur', () => check(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!fields.map(check).every(Boolean)) { status.textContent = ''; fields.find(f => f.classList.contains('invalid')).focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `${d.message}\n\n— ${d.name} (${d.email})`;
    location.href = `mailto:ashnitsingh237@gmail.com?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Opening your email app. Your message is ready to send.';
    form.reset();
  });
})();
