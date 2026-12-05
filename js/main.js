(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Keep the page usable even if an animation CDN fails.
  const loader = $('.loader');
  const dismissLoader = () => {
    if (!loader || loader.dataset.dismissed === 'true') return;
    loader.dataset.dismissed = 'true';
    loader.classList.add('done');
    window.setTimeout(() => loader.remove(), 800);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.setTimeout(dismissLoader, 150), { once: true });
  } else {
    window.setTimeout(dismissLoader, 150);
  }
  window.setTimeout(dismissLoader, 1800);

  // Native smooth scrolling is the reliable fallback; GSAP enhances it when available.
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOK && window.gsap && window.ScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      $$('.reveal').forEach((element) => {
        gsap.fromTo(element, { y: 28, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 90%', once: true }
        });
      });
      if ($('.hero-visual img')) gsap.fromTo('.hero-visual img', { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'power2.out' });
      if ($('.sun-disc')) gsap.to('.sun-disc', { y: 80, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      if ($('.service-grid')) gsap.from('.service-card', { y: 35, autoAlpha: 0, stagger: 0.14, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: '.service-grid', start: 'top 85%' } });
      if ($('.book')) gsap.from('.book', { y: 35, rotateY: -16, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.book-stage', start: 'top 85%' } });
    } catch (error) {
      console.warn('GrowthCo animations unavailable; showing static content.', error);
      $$('.reveal').forEach((element) => { element.style.opacity = '1'; element.style.visibility = 'visible'; });
    }
  } else {
    $$('.reveal').forEach((element) => { element.style.opacity = '1'; element.style.visibility = 'visible'; });
  }

  // Full-screen menu: works independently of GSAP.
  const menu = $('.menu-overlay');
  const toggle = $('.menu-toggle');
  const close = $('.menu-close');
  let menuOpen = false;
  const openMenu = () => {
    if (!menu || !toggle || menuOpen) return;
    menuOpen = true;
    menu.classList.add('is-open');
    menu.style.visibility = 'visible';
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-is-open');
    if (motionOK && window.gsap) {
      gsap.fromTo('.menu-links a', { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.07, duration: 0.5, delay: 0.12, ease: 'power3.out' });
    }
  };
  const closeMenu = () => {
    if (!menu || !toggle || !menuOpen) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-is-open');
    window.setTimeout(() => { if (!menuOpen) menu.style.visibility = 'hidden'; }, 450);
  };
  toggle?.addEventListener('click', openMenu);
  close?.addEventListener('click', closeMenu);
  $$('.menu-links a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

  // Demo lead magnet form (session-only; no real email is sent).
  const toast = $('#toast');
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3500);
  };
  const resourceForm = $('#resourceForm');
  resourceForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = $('#resourceEmail')?.value.trim();
    if (!email) return;
    try {
      const leads = JSON.parse(sessionStorage.getItem('growthco_resource_leads') || '[]');
      leads.push({ email, createdAt: new Date().toISOString() });
      sessionStorage.setItem('growthco_resource_leads', JSON.stringify(leads));
    } catch (error) { console.warn('Session storage unavailable.', error); }
    showToast('Thanks! Your demo request has been recorded.');
    resourceForm.reset();
  });

  // Three-step consultation application.
  const form = $('#applicationForm');
  const steps = form ? $$('.form-step', form) : [];
  const progress = $('#progressBar');
  const stepLabel = $('#stepLabel');
  const success = $('#successState');
  let currentStep = 0;
  const showStep = (index) => {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, i) => step.classList.toggle('active', i === currentStep));
    if (progress) progress.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
    if (stepLabel) stepLabel.textContent = `0${currentStep + 1} / 0${steps.length}`;
  };
  const validateStep = () => {
    const activeStep = steps[currentStep];
    if (!activeStep) return false;
    const required = $$('[required]', activeStep);
    for (const field of required) {
      if (field.type === 'radio') {
        if (!$(`input[name="${field.name}"]:checked`, activeStep)) {
          showToast('Please select an option to continue.');
          return false;
        }
      } else if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    return true;
  };
  $$('.next-step', form || document).forEach((button) => button.addEventListener('click', () => {
    if (validateStep()) showStep(currentStep + 1);
  }));
  $$('.back-step', form || document).forEach((button) => button.addEventListener('click', () => showStep(currentStep - 1)));
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateStep()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    data.createdAt = new Date().toISOString();
    data.reference = `GC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    try {
      const applications = JSON.parse(sessionStorage.getItem('growthco_applications') || '[]');
      applications.push(data);
      sessionStorage.setItem('growthco_applications', JSON.stringify(applications));
    } catch (error) { console.warn('Session storage unavailable.', error); }
    form.hidden = true;
    const formProgress = $('.form-progress');
    if (formProgress) formProgress.hidden = true;
    if (success) success.hidden = false;
    const reference = $('#applicationRef');
    if (reference) reference.textContent = `REFERENCE: ${data.reference}`;
  });
  $('#newApplication')?.addEventListener('click', () => {
    form?.reset();
    if (form) form.hidden = false;
    const formProgress = $('.form-progress');
    if (formProgress) formProgress.hidden = false;
    if (success) success.hidden = true;
    showStep(0);
  });
})();
