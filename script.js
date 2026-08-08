document.addEventListener('DOMContentLoaded', () => {

/* ==============================================
1. VIDEO INTRO ANIMATION
============================================== */
  const videoIntro  = document.getElementById('videoIntro');
  const introVideo  = document.getElementById('introVideo');
  const heroSwiper  = document.getElementById('heroSwiper');
  const heroContent = document.getElementById('heroContent');
  const body        = document.body;

  let introCompleted = false;

  // Bloquear scroll durante a intro
  body.classList.add('no-scroll');

  // ---- Detectar mobile vs desktop ----
  function isMobile() {
    return window.innerWidth <= 767;
  }

  function getVideoSrc() {
    if (isMobile()) {
      return 'Assets/Videos/VideoStart-Mobile.mp4';
    }
    return 'Assets/Videos/VideoStart-Desktop.mp4';
  }

  // Carregar o vídeo correto
  introVideo.src = getVideoSrc();
  introVideo.load();

  function completeIntro() {
    if (introCompleted) return;
    introCompleted = true;

    // Pausar vídeo no frame atual
    introVideo.pause();

    // Clonar vídeo para dentro do hero swiper
    const heroVideo = introVideo.cloneNode(true);
    heroVideo.removeAttribute('id');
    heroVideo.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:1;';

    // Inserir vídeo antes do conteúdo overlay
    const fallback = heroSwiper.querySelector('.hero__fallback');
    if (fallback) fallback.style.display = 'none';
    heroSwiper.insertBefore(heroVideo, heroContent);

    // Esconder overlay
    videoIntro.classList.add('is-hidden');

    // Desbloquear scroll
    body.classList.remove('no-scroll');

    // Mostrar conteúdo do hero
    setTimeout(() => {
      heroContent.classList.add('visible');
    }, 200);
  }

  function startShrinkAnimation() {
    const targetRect     = heroSwiper.getBoundingClientRect();
    const computedSwiper = getComputedStyle(heroSwiper);

    // Aplicar transição
    videoIntro.classList.add('animating');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        videoIntro.style.top          = targetRect.top + 'px';
        videoIntro.style.left         = targetRect.left + 'px';
        videoIntro.style.width        = targetRect.width + 'px';
        videoIntro.style.height       = targetRect.height + 'px';
        videoIntro.style.borderRadius = computedSwiper.borderRadius;
      });
    });

    function onTransitionEnd(e) {
      if (e.propertyName !== 'width') return;
      videoIntro.removeEventListener('transitionend', onTransitionEnd);
      completeIntro();
    }

    videoIntro.addEventListener('transitionend', onTransitionEnd);

    // Fallback
    setTimeout(() => {
      if (!introCompleted) completeIntro();
    }, 2000);
  }

  function initVideoIntro() {
    const skipTimeout = setTimeout(() => {
      if (!introCompleted) {
        videoIntro.classList.add('is-hidden');
        body.classList.remove('no-scroll');
        heroContent.classList.add('visible');
        introCompleted = true;
      }
    }, 6000);

    function onCanPlay() {
      clearTimeout(skipTimeout);

      // Tempo de reprodução antes de encolher
      // Desktop: 3.5s | Mobile: 2.5s
      const playDuration = isMobile() ? 2500 : 3500;

      setTimeout(() => {
        startShrinkAnimation();
      }, playDuration);
    }

    if (introVideo.readyState >= 3) {
      onCanPlay();
    } else {
      introVideo.addEventListener('canplay', onCanPlay, { once: true });
    }
  }

  initVideoIntro();

  /* ==============================================
     2. HEADER — SCROLL EFFECT
     ============================================== */
  const header = document.getElementById('header');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });


  /* ==============================================
     3. TESTIMONIALS CAROUSEL
     ============================================== */
  const track         = document.getElementById('testimonialsTrack');
  const prevBtn       = document.getElementById('testPrev');
  const nextBtn       = document.getElementById('testNext');
  const dotsContainer = document.getElementById('testDots');
  const cards         = track ? track.querySelectorAll('.testimonials__card') : [];
  let currentIndex    = 0;

  function getVisibleCount() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768)  return 2;
    return 1;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCount());
  }

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const count = getMaxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.classList.add('testimonials__dot');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      if (i === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    if (!dotsContainer) return;
    const dots = dotsContainer.querySelectorAll('.testimonials__dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function goTo(index) {
    if (!track || !cards.length) return;
    currentIndex = Math.max(0, Math.min(index, getMaxIndex()));

    const card      = cards[0];
    const gap       = 20;
    const cardWidth = card.offsetWidth + gap;
    const scrollPos = currentIndex * cardWidth;

    track.scrollTo({ left: scrollPos, behavior: 'smooth' });
    updateDots();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  // Sincronizar dots com scroll manual (touch)
  if (track) {
    let scrollTimer;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const card     = cards[0];
        const gap      = 20;
        const cardW    = card.offsetWidth + gap;
        const newIndex = Math.round(track.scrollLeft / cardW);
        if (newIndex !== currentIndex && newIndex <= getMaxIndex()) {
          currentIndex = newIndex;
          updateDots();
        }
      }, 80);
    }, { passive: true });
  }

  buildDots();
  window.addEventListener('resize', () => {
    currentIndex = Math.min(currentIndex, getMaxIndex());
    buildDots();
    goTo(currentIndex);
  });


  /* ==============================================
     4. SCROLL REVEAL (Intersection Observer)
     ============================================== */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Stagger delay baseado na posição do elemento entre os irmãos
            const parent   = entry.target.parentElement;
            const siblings = Array.from(parent.children).filter(el => el.classList.contains('reveal'));
            const index    = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = `${index * 0.1}s`;
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback: mostrar tudo
    revealElements.forEach((el) => el.classList.add('visible'));
  }


  /* ==============================================
     5. SMOOTH SCROLL PARA LINKS INTERNOS
     ============================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});