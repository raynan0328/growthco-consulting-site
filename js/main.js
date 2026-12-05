(() => {
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];
  const loader = $('.loader');
  let loaderDismissed = false;
  const dismissLoader = () => {
    if (loaderDismissed || !loader) return;
    loaderDismissed = true;
    loader.classList.add('done');
    window.setTimeout(() => { loader.remove(); }, 900);
  };
  // Handle cached pages, late script execution, and slow/unavailable external assets.
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    window.setTimeout(dismissLoader, 250);
  } else {
    document.addEventListener('DOMContentLoaded', () => window.setTimeout(dismissLoader, 250), { once: true });
    window.addEventListener('load', () => window.setTimeout(dismissLoader, 250), { once: true });
  }
  // Absolute fallback: never let the preloader cover the site indefinitely.
  window.setTimeout(dismissLoader, 2500);

  // Smooth scrolling and elegant reveal motion (graceful fallback without CDN).
  let lenis;
  if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .85 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);
    gsap.utils.toArray('.reveal').forEach((el, i) => gsap.fromTo(el,{y:32,opacity:0},{y:0,opacity:1,duration:1.05,ease:'power3.out',delay:el.closest('.hero')?.1:0,scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
    gsap.fromTo('.hero-visual img',{scale:1.18},{scale:1,duration:2.1,ease:'power2.out'});
    gsap.to('.sun-disc',{y:100,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
    gsap.from('.service-card',{y:45,opacity:0,stagger:.16,duration:.9,ease:'power2.out',scrollTrigger:{trigger:'.service-grid',start:'top 82%'}});
    gsap.from('.book',{y:50,rotateY:-28,opacity:0,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'.book-stage',start:'top 80%'}});
  } else { $$('.reveal').forEach(el=>el.style.opacity=1); }

  // Full-screen circular menu interaction.
  const menu = $('.menu-overlay'), toggle = $('.menu-toggle'), close = $('.menu-close');
  let menuOpen = false;
  function openMenu(){ menuOpen=true; toggle.setAttribute('aria-expanded','true'); menu.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; menu.style.visibility='visible'; if(window.gsap){gsap.to(menu,{clipPath:'inset(0 0 0% 0)',duration:.75,ease:'power4.inOut'});gsap.fromTo('.menu-links a',{y:45,opacity:0},{y:0,opacity:1,stagger:.08,duration:.6,delay:.25,ease:'power3.out'});}else menu.style.clipPath='inset(0)'; }
  function closeMenu(){menuOpen=false;toggle.setAttribute('aria-expanded','false');menu.setAttribute('aria-hidden','true');document.body.style.overflow='';if(window.gsap){gsap.to(menu,{clipPath:'inset(0 0 100% 0)',duration:.65,ease:'power4.inOut',onComplete:()=>menu.style.visibility='hidden'});}else{menu.style.clipPath='inset(0 0 100% 0)';menu.style.visibility='hidden';}}
  toggle.addEventListener('click',openMenu); close.addEventListener('click',closeMenu); $$('.menu-links a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)closeMenu();});

  // Demo lead magnet capture. Real delivery requires a connected GHL form/workflow.
  const toast = $('#toast');let toastTimer;
  function showToast(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3500);}
  $('#resourceForm').addEventListener('submit',e=>{e.preventDefault();const email=$('#resourceEmail').value.trim();if(!email)return;const leads=JSON.parse(sessionStorage.getItem('growthco_resource_leads')||'[]');leads.push({email,createdAt:new Date().toISOString()});sessionStorage.setItem('growthco_resource_leads',JSON.stringify(leads));showToast('Thanks! Your demo request has been recorded.');e.target.reset();});

  // Three-step consultation application with validation and session-only demo storage.
  const form=$('#applicationForm'), steps=$$('.form-step',form), progress=$('#progressBar'), label=$('#stepLabel'), success=$('#successState');let current=0;
  function showStep(index){steps.forEach((s,i)=>s.classList.toggle('active',i===index));current=index;progress.style.width=`${(index+1)/3*100}%`;label.textContent=`0${index+1} / 03`;}
  function validateStep(){const active=steps[current];const required= $$('[required]',active);for(const field of required){if(field.type==='radio'){if(!$$(`input[name="${field.name}"]:checked`,active).length){showToast('Please select an option to continue.');return false;}}else if(!field.checkValidity()){field.reportValidity();return false;}}return true;}
  $$('.next-step',form).forEach(btn=>btn.addEventListener('click',()=>{if(validateStep())showStep(Math.min(current+1,2));}));$$('.back-step',form).forEach(btn=>btn.addEventListener('click',()=>showStep(Math.max(current-1,0))));
  form.addEventListener('submit',e=>{e.preventDefault();if(!validateStep())return;const data=Object.fromEntries(new FormData(form).entries());data.createdAt=new Date().toISOString();data.reference='GC-'+Math.random().toString(36).slice(2,8).toUpperCase();const applications=JSON.parse(sessionStorage.getItem('growthco_applications')||'[]');applications.push(data);sessionStorage.setItem('growthco_applications',JSON.stringify(applications));form.hidden=true;$('.form-progress').hidden=true;success.hidden=false;$('#applicationRef').textContent=`REFERENCE: ${data.reference}`;});
  $('#newApplication').addEventListener('click',()=>{form.reset();form.hidden=false;$('.form-progress').hidden=false;success.hidden=true;showStep(0);});
})();
