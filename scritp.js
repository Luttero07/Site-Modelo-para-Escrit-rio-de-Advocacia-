/**
 * Monteiro, Alves & Associados — Landing Page Scripts
 * Handles: header scroll, mobile nav, scroll reveal, back-to-top, form, phone mask
 */

document.addEventListener('DOMContentLoaded', () => {
  // ===== ELEMENTS =====
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const navOverlay = document.getElementById('navOverlay');
  const backToTopBtn = document.getElementById('backToTop');
  const contactForm = document.getElementById('formContact');
  const navLinks = document.querySelectorAll('.header__nav-link');
  const revealElements = document.querySelectorAll('.reveal');

  // ===== HEADER SCROLL EFFECT =====
  let lastScrollY = 0;

  function handleHeaderScroll() {
    const scrollY = window.scrollY;

    if (scrollY > 60) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }

    lastScrollY = scrollY;
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll(); // Initial check

  // ===== MOBILE NAVIGATION =====
  function openMenu() {
    menuToggle.classList.add('active');
    mainNav.classList.add('open');
    navOverlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    mainNav.classList.remove('open');
    navOverlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', () => {
    if (mainNav.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navOverlay.addEventListener('click', closeMenu);

  // Close menu on nav link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('open')) {
      closeMenu();
    }
  });

  // ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      e.preventDefault();
      const target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // ===== SCROLL REVEAL (Intersection Observer) =====
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger animation based on index within the viewport batch
        const delay = Array.from(entry.target.parentElement.children)
          .filter(child => child.classList.contains('reveal'))
          .indexOf(entry.target) * 100;

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Math.min(delay, 400));

        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // ===== BACK TO TOP BUTTON =====
  function handleBackToTop() {
    if (window.scrollY > 500) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', handleBackToTop, { passive: true });
  handleBackToTop();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // ===== PHONE MASK =====
  const phoneInputs = document.querySelectorAll('input[type="tel"]');
  phoneInputs.forEach(phoneInput => {
    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 6) {
        value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
      } else if (value.length > 2) {
        value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
      } else if (value.length > 0) {
        value = `(${value}`;
      }

      e.target.value = value;
    });
  });

  // ===== FORM SUBMISSION (FormSubmit.co AJAX) =====
  function showFormMessage(form, msg, type) {
    // Remove existing messages in this form
    const existing = form.querySelector('.form-message');
    if (existing) existing.remove();

    const messageEl = document.createElement('div');
    messageEl.className = 'form-message';
    messageEl.textContent = msg;
    messageEl.style.cssText = `
      padding: 0.75rem 1rem;
      margin-bottom: 1rem;
      border-radius: 4px;
      font-size: 0.88rem;
      font-weight: 500;
      animation: fadeInUp 0.3s ease;
      ${type === 'error'
        ? 'background: rgba(220, 53, 69, 0.08); color: #dc3545; border: 1px solid rgba(220, 53, 69, 0.2);'
        : 'background: rgba(45, 125, 70, 0.08); color: #2D7D46; border: 1px solid rgba(45, 125, 70, 0.2);'
      }
    `;

    form.insertBefore(messageEl, form.firstChild);

    setTimeout(() => {
      messageEl.style.opacity = '0';
      messageEl.style.transition = 'opacity 0.3s ease';
      setTimeout(() => messageEl.remove(), 300);
    }, 4000);
  }

  function setupFormSubmission(formId, submitBtnId, prefix = '') {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = document.getElementById(submitBtnId);
      const originalText = submitBtn.innerHTML;

      // Simple validation
      const name = document.getElementById(`${prefix}name`).value.trim();
      const email = document.getElementById(`${prefix}email`).value.trim();
      const message = document.getElementById(`${prefix}message`).value.trim();
      const phoneInput = document.getElementById(`${prefix}phone`);
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const subjectSelect = document.getElementById(`${prefix}subject`);
      const subject = subjectSelect ? subjectSelect.options[subjectSelect.selectedIndex].text : '';

      if (!name || !email || !message) {
        showFormMessage(form, 'Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showFormMessage(form, 'Por favor, insira um e-mail válido.', 'error');
        return;
      }

      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';

      // Submit via FormSubmit AJAX
      fetch("https://formsubmit.co/ajax/gustavoluttero.dev@gmail.com", {
        method: "POST",
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          "Nome": name,
          "E-mail": email,
          "Telefone": phone,
          "Área de Interesse": subject,
          "Mensagem": message
        })
      })
      .then(response => {
        if (response.ok) {
          return response.json();
        }
        throw new Error('Erro ao enviar a mensagem.');
      })
      .then(data => {
        submitBtn.textContent = '✓ Mensagem Enviada!';
        submitBtn.style.background = '#2D7D46';
        submitBtn.style.color = '#FFFFFF';
        submitBtn.style.opacity = '1';
        form.reset();

        showFormMessage(form, 'Sua mensagem foi enviada com sucesso! Responderemos em breve.', 'success');

        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          submitBtn.style.background = '';
          submitBtn.style.color = '';
        }, 4000);
      })
      .catch(error => {
        showFormMessage(form, 'Ocorreu um erro ao enviar. Por favor, tente novamente.', 'error');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        submitBtn.style.background = '';
        submitBtn.style.color = '';
        submitBtn.style.opacity = '';
      });
    });
  }

  setupFormSubmission('formContact', 'submitBtn', '');
  setupFormSubmission('formSidebar', 'sidebarSubmitBtn', 'sidebar-');

  // ===== COUNTER ANIMATION FOR STATS =====
  const statNumbers = document.querySelectorAll('.hero__stat-number');

  function animateCounter(el) {
    const text = el.textContent;
    const hasPlus = text.includes('+');
    const hasPercent = text.includes('%');
    const hasDot = text.includes('.');

    let target;
    if (hasDot) {
      // Handle "3.500+"
      target = parseInt(text.replace(/\D/g, ''));
    } else {
      target = parseInt(text.replace(/\D/g, ''));
    }

    const duration = 2000;
    const start = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      let current = Math.floor(eased * target);

      if (hasDot) {
        // Format as "X.XXX"
        const formatted = current.toLocaleString('pt-BR');
        el.textContent = formatted + (hasPlus ? '+' : '');
      } else if (hasPercent) {
        el.textContent = current + '%';
      } else {
        el.textContent = current + (hasPlus ? '+' : '');
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // Observe hero stats for counter animation
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const numbers = entry.target.querySelectorAll('.hero__stat-number');
        numbers.forEach((num, i) => {
          setTimeout(() => animateCounter(num), i * 200);
        });
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero__stats');
  if (heroStats) {
    statsObserver.observe(heroStats);
  }

  // ===== ACTIVE NAV LINK HIGHLIGHT =====
  const sections = document.querySelectorAll('section[id]');

  function highlightNav() {
    const scrollY = window.scrollY + header.offsetHeight + 50;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.style.color = 'var(--color-white)';
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });
});
