/* Cilantro motion: Lenis smooth scroll + GSAP ScrollTrigger scenes.
   Everything is visible without this file; hidden states exist only under .js-motion. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.4 });
    }));
    const menu = document.getElementById('menu');
    if (menu) menu.addEventListener('toggle', () => (menu.open ? lenis.stop() : lenis.start()));
  }

  // marks: elements that start hidden under .js-motion
  const mark = (sel, cls) => document.querySelectorAll(sel).forEach((n) => n.classList.add(cls));
  mark('.sides__head p, .col__head > *, .dish figcaption, .clock, .stop h3, .stop p, .seven p, .sweet .frame, .sweet figcaption, .order__text > *, .floor, .facts > div, .visit .actions', 'mo');
  mark('.dish__img, .stop .frame, .order .frame', 'mo-clip');
  document.querySelectorAll('h2:not(.visually-hidden)').forEach((h) => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  });

  const st = (trigger, start = 'top 85%') => ({ trigger, start, toggleActions: 'play none none none' });
  const rise = (targets, trigger, opts = {}) => gsap.fromTo(targets, { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: st(trigger, opts.start), ...opts.vars });

  // marquee speeds up with scroll velocity
  const track = document.querySelector('.ticker__track');
  const anim = track && track.getAnimations ? track.getAnimations()[0] : null;
  if (anim) {
    let rate = 1;
    gsap.ticker.add(() => {
      const v = lenis ? Math.abs(lenis.velocity) : 0;
      rate += (1 + Math.min(v * 0.5, 7) - rate) * 0.08;
      anim.playbackRate = rate;
    });
  }

  const build = (lite) => {
    // hero: headline lines rise, the plate spins in, then turns as you leave
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .fromTo('.hero h1 .line', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 })
      .fromTo('.plate', { opacity: 0, scale: 0.6, rotation: -50 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.4, ease: 'expo.out' }, 0.1)
      .fromTo(['.hero__sub', '.hero .actions', '.switch__hint'], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.4);
    const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.plate__disc', { rotation: 120, ease: 'none', scrollTrigger: heroScrub });
    if (!lite) gsap.to('.hero h1', { y: -70, ease: 'none', scrollTrigger: heroScrub });

    // headlines: word by word
    document.querySelectorAll('h2:not(.visually-hidden)').forEach((h) => {
      if (h.closest('.seven')) return;
      gsap.fromTo(h.querySelectorAll('.w > span'), { yPercent: 115, y: 0 },
        { yPercent: 0, y: 0, duration: 1.1, ease: 'power4.out', stagger: 0.07, scrollTrigger: st(h, 'top 88%') });
    });

    // the two sides: photographs open like curtains, one after another
    rise('.sides__head p', '.sides__head');
    gsap.utils.toArray('.col').forEach((col) => {
      gsap.timeline({ scrollTrigger: st(col, 'top 80%') })
        .fromTo(col.querySelectorAll('.col__head > *'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 })
        .fromTo(col.querySelectorAll('.dish__img'), { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.2, ease: 'expo.out', stagger: 0.12 }, 0.1)
        .fromTo(col.querySelectorAll('.dish__img img'), { scale: 1.4 }, { scale: 1, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0.1)
        .fromTo(col.querySelectorAll('.dish figcaption'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.5);
    });

    // the day: clock rises, each stop's photograph is wiped open
    rise('.clock', '.day__pin');
    gsap.utils.toArray('.stop').forEach((s, i, all) => {
      const frame = s.querySelector('.frame');
      gsap.timeline({ scrollTrigger: st(s, 'top 82%') })
        .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.out' })
        .fromTo(frame.querySelector('img'), { scale: 1.35 }, { scale: 1, duration: 1.5, ease: 'expo.out' }, 0)
        .fromTo(s.querySelectorAll('h3, p'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.35);
      if (i < all.length - 1) {
        // sticky stack: the card underneath shrinks back as the next one lands on it
        gsap.to(s, { scale: 0.94, ease: 'none', transformOrigin: '50% 0%',
          scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top 25%', scrub: true } });
      }
    });
    if (!lite) {
      // the sticky stack hides earlier cards, so the clock follows the stack itself
      const ring = document.querySelector('.ring');
      let moment = document.getElementById('moment');
      const setClock = (s) => {
        ring.style.setProperty('--p', s.dataset.p);
        if (moment.textContent !== s.dataset.time) { const n = document.createElement('span'); n.textContent = s.dataset.time; moment.replaceWith(n); moment = n; }
      };
      const stops = gsap.utils.toArray('.stop');
      stops.forEach((s, i) => ScrollTrigger.create({
        trigger: s, start: 'top 60%', end: 'bottom top',
        onEnter: () => setClock(s), onEnterBack: () => setClock(s),
        onLeaveBack: () => { if (i > 0) setClock(stops[i - 1]); },
      }));
    }

    // signature: the seven. The dark room irises open, the 7 spins up out of the dark, then the screen pins while the line is spoken
    const sec = document.querySelector('.seven');
    gsap.fromTo(sec, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(100% at 50% 50%)', ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top top', scrub: true } });
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, start: 'top top', end: lite ? '+=85%' : '+=120%', pin: true, scrub: 0.8, anticipatePin: 1 },
    })
      .fromTo('.seven__num', { opacity: 0, scale: 0.3, rotation: -16 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.2, ease: 'power2.out' })
      .fromTo('.seven h2 .w > span', { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }, 0.7)
      .fromTo('.seven p', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7 }, '>-0.3')
      .to('.seven__num', { scale: 1.1, rotation: 3, duration: 1 }, '>');

    // desserts: the plates spin in, staggered
    const figs = gsap.utils.toArray('.sweet figure');
    gsap.timeline({ scrollTrigger: st('.sweet', 'top 78%') })
      .fromTo('.sweet .frame', { opacity: 0, scale: 0.4, rotation: -120 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.3, ease: 'expo.out', stagger: 0.15 })
      .fromTo('.sweet figcaption', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.15 }, 0.5);
    if (!lite) figs.forEach((f, i) => gsap.fromTo(f, { y: [70, 0, 70][i] }, { y: [-20, -70, -20][i], ease: 'none', scrollTrigger: { trigger: '.sweet', start: 'top bottom', end: 'bottom top', scrub: true } }));

    // order: curtain wipe across the neon, photograph drifts inside
    const of = document.querySelector('.order .frame');
    gsap.fromTo(of, { clipPath: 'inset(0% 100% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.5, ease: 'expo.out', scrollTrigger: st(of, 'top 80%') });
    gsap.fromTo('.order .frame img', { scale: 1.25, yPercent: -6 }, { scale: 1.25, yPercent: 6, ease: 'none', scrollTrigger: { trigger: of, start: 'top bottom', end: 'bottom top', scrub: true } });
    rise('.order__text > *', '.order__text', { start: 'top 80%' });

    // visit and footer
    rise('.floor, .facts > div, .visit .actions', '.visit', { start: 'top 70%' });
    gsap.fromTo('.badge', { rotation: -200 }, { rotation: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 60.01rem)', () => build(false));
  mm.add('(max-width: 60rem)', () => build(true));

  // refresh once pictures are in
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 120); };
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', later, { once: true }); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
