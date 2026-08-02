(function(){
  "use strict";

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Mobile nav + backdrop (defined first: header scroll needs it) ---------- */
  const burger = document.getElementById('burgerBtn');
  const mobileNav = document.getElementById('mobileNav');
  const mobileBackdrop = document.getElementById('mobileBackdrop');

  const closeMobileNav = () => {
    mobileNav.classList.remove('open');
    mobileBackdrop.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
    document.body.style.overflow = '';
  };
  const toggleMobileNav = () => {
    const open = mobileNav.classList.toggle('open');
    mobileBackdrop.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  burger.addEventListener('click', toggleMobileNav);
  mobileBackdrop.addEventListener('click', closeMobileNav);
  document.querySelectorAll('.mnav-link, .mnav-cta').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileNav();
  });

  /* ---------- Header: scrolled state + hide-on-scroll-down ---------- */
  const header = document.getElementById('siteHeader');
  let lastScrollY = window.scrollY;

  const onHeaderScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);

    if (!mobileNav.classList.contains('open')){
      if (y > lastScrollY && y > 220){
        header.classList.add('hide-nav');
      } else {
        header.classList.remove('hide-nav');
      }
    }
    lastScrollY = y;
  };
  onHeaderScroll();
  window.addEventListener('scroll', onHeaderScroll, { passive:true });

  /* ---------- Hero parallax ---------- */
  const heroBgImg = document.getElementById('heroBgImg');
  const heroSection = document.getElementById('inicio');
  const heroPortrait = document.getElementById('heroPortrait');

  if (heroBgImg && !prefersReducedMotion){
    const onParallax = () => {
      const rect = heroSection.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = -rect.top; // how far we've scrolled into the hero
      heroBgImg.style.transform = `translateY(${progress * 0.22}px)`;
      if (heroPortrait){
        heroPortrait.style.transform = `translateY(${progress * -0.06}px)`;
      }
    };
    onParallax();
    window.addEventListener('scroll', onParallax, { passive:true });
  }

  /* ---------- Active nav link + sliding gold indicator ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const navList = document.getElementById('navList');
  const navIndicator = document.getElementById('navIndicator');

  const moveIndicator = (link) => {
    if (!link || !navIndicator || !navList) return;
    const listRect = navList.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navIndicator.style.left = (linkRect.left - listRect.left) + 'px';
    navIndicator.style.width = linkRect.width + 'px';
    navIndicator.classList.add('ready');
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const id = entry.target.getAttribute('id');
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
        moveIndicator(document.querySelector('.nav-link.active'));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObserver.observe(s));

  window.addEventListener('resize', () => moveIndicator(document.querySelector('.nav-link.active')));
  window.addEventListener('load', () => moveIndicator(document.querySelector('.nav-link.active')));
  // Fallback in case fonts shift layout after initial paint
  setTimeout(() => moveIndicator(document.querySelector('.nav-link.active')), 500);

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting){
        const siblingIndex = Array.prototype.indexOf.call(
          entry.target.parentElement ? entry.target.parentElement.children : [],
          entry.target
        );
        const delay = Math.max(0, siblingIndex % 6) * 80;
        entry.target.style.transitionDelay = delay + 'ms';
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Animated stat counters ---------- */
  const statBlocks = document.querySelectorAll('.stat');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1700;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('pt-BR') + suffix;
      if (progress < 1){
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('pt-BR') + suffix;
        el.classList.add('counted');
      }
    };
    requestAnimationFrame(step);
  };
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        const numberEl = entry.target.querySelector('.stat-number');
        if (numberEl) animateCount(numberEl);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  statBlocks.forEach(s => statsObserver.observe(s));

  /* ---------- 3D tilt on premium cards (desktop only) ---------- */
  if (!isTouch && !prefersReducedMotion){
    document.querySelectorAll('.tilt').forEach(card => {
      let bounds;
      const strength = 8; // max degrees of rotation

      const handleMove = (e) => {
        bounds = bounds || card.getBoundingClientRect();
        const x = (e.clientX - bounds.left) / bounds.width;  // 0..1
        const y = (e.clientY - bounds.top) / bounds.height;  // 0..1
        const rotateY = (x - 0.5) * strength * 2;
        const rotateX = (0.5 - y) * strength * 2;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      };
      const reset = () => {
        bounds = null;
        card.style.transform = '';
      };

      card.addEventListener('mouseenter', () => { bounds = card.getBoundingClientRect(); });
      card.addEventListener('mousemove', handleMove);
      card.addEventListener('mouseleave', reset);
    });
  }

  /* ---------- Testimonial carousel ---------- */
  const track = document.getElementById('testTrack');
  const slides = track ? Array.from(track.querySelectorAll('.testimonial')) : [];
  const dotsWrap = document.getElementById('testDots');
  let current = 0;
  let autoTimer;

  if (slides.length){
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'test-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Ir para depoimento ' + (i + 1));
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    slides[0].classList.add('active');

    function goTo(index){
      slides[current].classList.remove('active');
      dotsWrap.children[current].classList.remove('active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('active');
      dotsWrap.children[current].classList.add('active');
    }

    document.querySelector('.test-prev').addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    document.querySelector('.test-next').addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    function resetAuto(){
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 6000);
    }
    resetAuto();
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item){
          other.classList.remove('open');
          other.querySelector('.faq-answer').style.maxHeight = null;
        }
      });
      item.classList.toggle('open', !isOpen);
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Contact form (demo only, no backend) ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      note.textContent = 'Mensagem enviada com sucesso. Entraremos em contato em breve. (Formulário de demonstração)';
      form.reset();
    });
  }

})();
