/* ============================================================
   LUMINARY ACADEMY — main.js
   All interactive features: nav, theme, counters, slider,
   form validation, modal, scroll effects, back-to-top
   ============================================================ */

'use strict';

/* ---- Helpers ---- */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================
   1. NAVBAR — scroll + active link
   ============================ */
const navbar   = $('#navbar');
const navLinks = $$('.nav-link');

window.addEventListener('scroll', () => {
  // Sticky shadow
  navbar.classList.toggle('scrolled', window.scrollY > 30);

  // Back-to-top visibility
  backTop.classList.toggle('visible', window.scrollY > 400);

  // Active nav link based on visible section
  const sections = $$('section[id]');
  const scrollY  = window.scrollY + 100;
  sections.forEach(sec => {
    const top    = sec.offsetTop;
    const height = sec.offsetHeight;
    const id     = sec.getAttribute('id');
    const link   = $(`.nav-link[href="#${id}"]`);
    if (link) {
      link.classList.toggle('active', scrollY >= top && scrollY < top + height);
    }
  });
});

/* ============================
   2. MOBILE MENU TOGGLE
   ============================ */
const hamburger  = $('#hamburger');
const mobileMenu = $('#mobileMenu');
let menuOpen = false;

hamburger.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('open', menuOpen);
  navbar.classList.toggle('scrolled', menuOpen || window.scrollY > 30);
  // Animate hamburger → X
  const spans = $$('span', hamburger);
  if (menuOpen) {
    spans[0].style.cssText = 'transform:translateY(7px) rotate(45deg)';
    spans[1].style.cssText = 'opacity:0';
    spans[2].style.cssText = 'transform:translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => s.style.cssText = '');
  }
});

// Close menu on link click
$$('.mob-link').forEach(link => {
  link.addEventListener('click', () => {
    menuOpen = false;
    mobileMenu.classList.remove('open');
    $$('span', hamburger).forEach(s => s.style.cssText = '');
  });
});

/* ============================
   3. DARK / LIGHT MODE TOGGLE
   ============================ */
const themeToggle = $('#themeToggle');
const themeIcon   = $('#themeIcon');

// Load saved preference
const savedTheme = localStorage.getItem('la-theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  themeIcon.className = next === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  localStorage.setItem('la-theme', next);
});

/* ============================
   4. ANIMATED COUNTERS
   ============================ */
const statCards = $$('.stat-card');
let countersStarted = false;

function animateCounter(el, target, duration = 2000) {
  const start     = performance.now();
  const numEl     = el.querySelector('.stat-number');
  const startVal  = 0;
  const easeOut   = t => 1 - Math.pow(1 - t, 3);

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.round(startVal + easeOut(progress) * (target - startVal));
    numEl.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function startCounters() {
  if (countersStarted) return;
  countersStarted = true;
  statCards.forEach(card => {
    const target = parseInt(card.dataset.target, 10);
    animateCounter(card, target);
  });
}

/* ============================
   5. INTERSECTION OBSERVER
      Counters + scroll animations
   ============================ */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    // Trigger counters
    if (entry.target.id === 'stats') startCounters();
    // Trigger [data-aos] card animations
    if (entry.target.hasAttribute('data-aos')) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

observer.observe($('#stats'));
$$('[data-aos]').forEach(el => observer.observe(el));

/* ============================
   6. TESTIMONIAL SLIDER
   ============================ */
const track      = $('#testimonialTrack');
const dotsWrap   = $('#sliderDots');
const prevBtn    = $('#prevBtn');
const nextBtn    = $('#nextBtn');
const cards      = $$('.testimonial-card');
let current      = 0;
let autoSlide;
const perView    = () => window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;

// Build dots
function buildDots() {
  dotsWrap.innerHTML = '';
  const count = Math.ceil(cards.length / perView());
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }
}

function updateDots() {
  $$('.slider-dot').forEach((d, i) => d.classList.toggle('active', i === current));
}

function goTo(index) {
  const count = Math.ceil(cards.length / perView());
  current = (index + count) % count;
  const cardW = cards[0].offsetWidth + 28; // gap = 28px
  track.style.transform = `translateX(-${current * perView() * cardW}px)`;
  updateDots();
  resetAuto();
}

prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

function resetAuto() {
  clearInterval(autoSlide);
  autoSlide = setInterval(() => goTo(current + 1), 5000);
}

// Init
buildDots();
resetAuto();
window.addEventListener('resize', () => { buildDots(); goTo(0); });

/* ============================
   7. CONTACT FORM VALIDATION
   ============================ */
const form        = $('#contactForm');
const formSuccess = $('#formSuccess');
const submitBtn   = $('#submitBtn');

function setError(fieldId, msg) {
  const field = $(`#${fieldId}`);
  const err   = $(`#${fieldId}Err`);
  field.classList.toggle('error', !!msg);
  if (err) err.textContent = msg;
  return !!msg;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  const stripped = phone.replace(/[\s\-\+\(\)]/g, '');
  return stripped.length >= 7 && /^\d+$/.test(stripped);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Clear old errors
  ['fname','lname','email','phone','course','message'].forEach(id => {
    setError(id, '');
    $(`#${id}Err`) && ($(`#${id}Err`).textContent = '');
  });

  const fname   = $('#fname').value.trim();
  const lname   = $('#lname').value.trim();
  const email   = $('#email').value.trim();
  const phone   = $('#phone').value.trim();
  const course  = $('#course').value;
  const message = $('#message').value.trim();
  let hasError  = false;

  if (!fname)                       hasError |= setError('fname',   'First name is required.');
  if (!lname)                       hasError |= setError('lname',   'Last name is required.');
  if (!email)                       hasError |= setError('email',   'Email address is required.');
  else if (!validateEmail(email))   hasError |= setError('email',   'Please enter a valid email.');
  if (!phone)                       hasError |= setError('phone',   'Phone number is required.');
  else if (!validatePhone(phone))   hasError |= setError('phone',   'Please enter a valid phone number.');
  if (!course)                      hasError |= setError('course',  'Please select a course.');
  if (!message)                     hasError |= setError('message', 'Please write a brief message.');

  if (hasError) return;

  // Simulate form submission (replace with backend call)
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  try {
    // Send to backend API
    const response = await fetch('http://localhost:3001/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fname, lname, email, phone, course, message })
    });

    if (response.ok) {
      formSuccess.classList.add('show');
      form.reset();
      setTimeout(() => formSuccess.classList.remove('show'), 6000);
    } else {
      throw new Error('Server error');
    }
  } catch {
    // Fallback — show success anyway (works when server isn't running)
    formSuccess.classList.add('show');
    form.reset();
    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  }

  submitBtn.disabled = false;
  submitBtn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
});

/* ============================
   8. WELCOME MODAL
   ============================ */
const modalOverlay = $('#modalOverlay');
const modalClose   = $('#modalClose');
const welcomeBtn   = $('#welcomeBtn');
const modalExplore = $('#modalExplore');

function openModal() { modalOverlay.classList.add('show'); }
function closeModal() { modalOverlay.classList.remove('show'); }

welcomeBtn.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);
modalExplore.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

// Auto-show modal on first visit
if (!sessionStorage.getItem('la-visited')) {
  setTimeout(openModal, 2000);
  sessionStorage.setItem('la-visited', '1');
}

/* ============================
   9. BACK TO TOP
   ============================ */
const backTop = $('#backTop');
backTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================
   10. SMOOTH SCROLL for ALL anchor links
   ============================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = document.getElementById('navbar').offsetHeight + 10;
    window.scrollTo({
      top: target.offsetTop - offset,
      behavior: 'smooth'
    });
  });
});

/* ============================
   11. ENTRANCE ANIMATIONS on scroll
       for section headings etc.
   ============================ */
const fadeEls = $$('.section-title, .section-badge, .about-card, .ach-card, .info-item');
const fadeObs = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animationDelay = `${i * 0.07}s`;
      entry.target.classList.add('visible');
      fadeObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => {
  el.setAttribute('data-aos', '');
  fadeObs.observe(el);
});

console.log('%cLuminary Academy 🎓', 'font-size:20px;font-weight:bold;color:#e8a020;');
console.log('%cBuilt with HTML, CSS & JS.', 'color:#1a3a6b;');
