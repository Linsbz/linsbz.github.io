/**
 * main.js — Portfolio Lincoln Silva Bazoni
 * Clean Code: funções pequenas, responsabilidade única, sem globals desnecessários
 */

// ── Typewriter ───────────────────────────────────────────────
const TypeWriter = (() => {
  const phrases = [
    'Desenvolvedor Full Stack',
    'Especialista em C# / .NET',
    'Apaixonado por Clean Code',
    'Entusiasta de Infraestrutura',
  ];
  let phraseIndex = 0;
  let charIndex   = 0;
  let isDeleting  = false;
  const SPEED_TYPE   = 80;
  const SPEED_DELETE = 40;
  const PAUSE_END    = 1800;
  const PAUSE_START  = 400;

  function getEl() { return document.getElementById('typewriter'); }

  function tick() {
    const el = getEl();
    if (!el) return;

    const current = phrases[phraseIndex];
    el.textContent = isDeleting
      ? current.slice(0, charIndex - 1)
      : current.slice(0, charIndex + 1);

    charIndex += isDeleting ? -1 : 1;

    if (!isDeleting && charIndex === current.length) {
      setTimeout(() => { isDeleting = true; tick(); }, PAUSE_END);
      return;
    }
    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setTimeout(tick, PAUSE_START);
      return;
    }

    setTimeout(tick, isDeleting ? SPEED_DELETE : SPEED_TYPE);
  }

  return { start: () => setTimeout(tick, 600) };
})();

// ── Nav scroll behaviour ─────────────────────────────────────
const Nav = (() => {
  const nav     = document.getElementById('nav');
  const links   = document.querySelectorAll('.nav__link:not(.btn-nav)');
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 20);
    highlightActive();
  }

  function highlightActive() {
    const scrollMid = window.scrollY + window.innerHeight / 2;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      if (scrollMid >= top && scrollMid < bottom) {
        links.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  return {
    init() {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  };
})();

// ── Mobile Menu ──────────────────────────────────────────────
const MobileMenu = (() => {
  let overlay = null;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';
    overlay.id = 'mobileOverlay';
    const links = ['#about','#skills','#experience','#education','#contact'];
    const labels = ['Sobre','Skills','Experiência','Formação','Contato'];
    links.forEach((href, i) => {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = labels[i];
      a.addEventListener('click', close);
      overlay.appendChild(a);
    });
    document.body.appendChild(overlay);
  }

  function open()  {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    document.getElementById('burger').classList.remove('open');
  }

  return {
    init() {
      build();
      const btn = document.getElementById('burger');
      btn.addEventListener('click', () => {
        const isOpen = overlay.classList.contains('open');
        isOpen ? close() : (btn.classList.add('open'), open());
      });
    }
  };
})();

// ── Reveal on Scroll ─────────────────────────────────────────
const RevealObserver = (() => {
  const options = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, options);

  return {
    init() {
      document.querySelectorAll(
        '.section__header, .about__grid, .skill-group, .skill-bars, ' +
        '.timeline__card, .edu-card, .contact__grid, .info-card'
      ).forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
      });
    }
  };
})();

// ── Skill Bar Animator ───────────────────────────────────────
const SkillBars = (() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        const width = bar.dataset.width;
        requestAnimationFrame(() => { bar.style.width = `${width}%`; });
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.3 });

  return {
    init() {
      const container = document.querySelector('.skill-bars');
      if (container) observer.observe(container);
    }
  };
})();

// ── Contact Form ─────────────────────────────────────────────
const ContactForm = (() => {
  function validateName(val)    { return val.trim().length >= 2; }
  function validateEmail(val)   { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()); }
  function validateMessage(val) { return val.trim().length >= 10; }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }
  function clearErrors() {
    ['nameError','emailError','messageError'].forEach(id => showError(id, ''));
  }

  function validate(name, email, message) {
    let valid = true;
    if (!validateName(name)) {
      showError('nameError', 'Nome deve ter pelo menos 2 caracteres.');
      valid = false;
    }
    if (!validateEmail(email)) {
      showError('emailError', 'Informe um e-mail válido.');
      valid = false;
    }
    if (!validateMessage(message)) {
      showError('messageError', 'Mensagem deve ter pelo menos 10 caracteres.');
      valid = false;
    }
    return valid;
  }

  async function submit(e) {
    e.preventDefault();
    clearErrors();

    const form    = e.target;
    const name    = form.name.value;
    const email   = form.email.value;
    const message = form.message.value;

    if (!validate(name, email, message)) return;

    const btn    = document.getElementById('submitBtn');
    const status = document.getElementById('formStatus');
    btn.disabled    = true;
    btn.textContent = 'Enviando...';

    try {
      // Chama a API C# backend
      const res = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) throw new Error('Erro no servidor');

      status.textContent = '✓ Mensagem enviada com sucesso! Entrarei em contato em breve.';
      status.style.color = 'var(--green)';
      form.reset();
    } catch {
      status.textContent = '✕ Não foi possível enviar. Tente por e-mail diretamente.';
      status.style.color = '#f07070';
    } finally {
      btn.disabled    = false;
      btn.textContent = 'Enviar Mensagem';
    }
  }

  return {
    init() {
      const form = document.getElementById('contactForm');
      if (form) form.addEventListener('submit', submit);
    }
  };
})();

// ── Footer Year ──────────────────────────────────────────────
function setFooterYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

// ── Smooth scroll for anchor links ──────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ── Bootstrap ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  TypeWriter.start();
  Nav.init();
  MobileMenu.init();
  RevealObserver.init();
  SkillBars.init();
  ContactForm.init();
  setFooterYear();
  initSmoothScroll();
});
