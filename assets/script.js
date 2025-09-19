(() => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Lightbox elements and helpers
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let lbGroup = [];
  let lbIndex = -1;
  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
  }
  function openLightboxFromEl(el, groupSelector) {
    if (!el) return;
    if (groupSelector) {
      const list = Array.from(document.querySelectorAll(groupSelector));
      lbGroup = list.map(i => ({ src: i.currentSrc || i.src, alt: i.alt || '' }));
      lbIndex = Math.max(0, list.indexOf(el));
    } else {
      lbGroup = [{ src: el.currentSrc || el.src, alt: el.alt || '' }];
      lbIndex = 0;
    }
    const item = lbGroup[lbIndex];
    openLightbox(item.src, item.alt);
    updateLightboxNav();
  }
  function updateLightboxNav() {
    const show = lbGroup.length > 1;
    if (lightboxPrev) lightboxPrev.style.display = show ? '' : 'none';
    if (lightboxNext) lightboxNext.style.display = show ? '' : 'none';
  }
  function lightboxStep(delta) {
    if (!lbGroup.length) return;
    lbIndex = (lbIndex + delta + lbGroup.length) % lbGroup.length;
    const item = lbGroup[lbIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || '';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target === lightboxImg) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (!lightbox.hidden && lbGroup.length > 1) {
        if (e.key === 'ArrowLeft') lightboxStep(-1);
        if (e.key === 'ArrowRight') lightboxStep(1);
      }
    });
    lightboxPrev?.addEventListener('click', (e) => { e.stopPropagation(); lightboxStep(-1); });
    lightboxNext?.addEventListener('click', (e) => { e.stopPropagation(); lightboxStep(1); });
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');
  if (menuToggle && siteNav) {
    function setNav(open) {
      if (open) {
        siteNav.classList.add('open');
        menuToggle.setAttribute('aria-expanded', 'true');
      } else {
        siteNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    }
    menuToggle.addEventListener('click', () => {
      const open = !siteNav.classList.contains('open');
      setNav(open);
    });
    siteNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setNav(false));
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) setNav(false);
    });
    document.addEventListener('click', (e) => {
      if (!siteNav.classList.contains('open')) return;
      if (e.target === menuToggle || menuToggle.contains(e.target)) return;
      if (siteNav.contains(e.target)) return;
      setNav(false);
    });
  }

  // Hero slider
  const heroTrack = document.getElementById('heroTrack');
  const heroDots = document.getElementById('heroDots');
  const heroImages = [
    'assets/hero-3.jpg',
    'assets/hero.jpg',
    'assets/hero-2.jpg'
  ];
  if (heroTrack && heroDots) {
    // Build slides
    heroImages.forEach((src, i) => {
      const slide = document.createElement('div');
      slide.className = 'hero-slide';
      const img = document.createElement('img');
      img.src = src;
      img.alt = `Hero image ${i+1}`;
      if (i > 0) img.loading = 'lazy';
      slide.appendChild(img);
      heroTrack.appendChild(slide);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to slide ${i+1}`);
      dot.addEventListener('click', () => goTo(i));
      heroDots.appendChild(dot);
    });

    let index = 0;
    let timer = null;
    const count = heroImages.length;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const intervalMs = 3000;

    function render() {
      heroTrack.style.transform = `translateX(${-index * 100}%)`;
      [...heroDots.children].forEach((el, i) => el.setAttribute('aria-current', i === index ? 'true' : 'false'));
    }
    function goTo(i) { index = (i + count) % count; render(); restart(); }
    function next() { goTo(index + 1); }
    function start() { if (reduceMotion || timer) return; timer = setInterval(next, intervalMs); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stop(); start(); }

    render();
    start();

    // Hover/focus: keep autoplay even when hovered as requested

    // Swipe/drag support
    let isDragging = false;
    let startX = 0;
    let lastX = 0;
    let startTime = 0;
    let pointerId = null;

    function percentFor(deltaPx) {
      const width = heroTrack.clientWidth || 1;
      return (deltaPx / width) * 100;
    }

    function onPointerDown(e) {
      pointerId = e.pointerId;
      heroTrack.setPointerCapture?.(pointerId);
      isDragging = true;
      startX = lastX = e.clientX;
      startTime = e.timeStamp;
      stop();
      heroTrack.classList.add('dragging');
    }
    function onPointerMove(e) {
      if (!isDragging) return;
      lastX = e.clientX;
      const delta = lastX - startX;
      const pct = (-index * 100) + percentFor(delta);
      heroTrack.style.transform = `translateX(${pct}%)`;
    }
    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      heroTrack.classList.remove('dragging');
      heroTrack.releasePointerCapture?.(pointerId);
      const delta = lastX - startX;
      const dt = Math.max(1, e.timeStamp - startTime);
      const velocity = Math.abs(delta / dt); // px per ms
      const threshold = (heroTrack.clientWidth || 1) * 0.15;
      if (Math.abs(delta) > threshold || velocity > 0.6) {
        if (delta < 0) next(); else goTo(index - 1);
      } else {
        render();
      }
      start();
    }

    if ('PointerEvent' in window) {
      heroTrack.addEventListener('pointerdown', onPointerDown);
      heroTrack.addEventListener('pointermove', onPointerMove);
      heroTrack.addEventListener('pointerup', onPointerUp);
      heroTrack.addEventListener('pointercancel', onPointerUp);
    } else {
      // Fallback: touch events
      const onTouchStart = (e) => {
        if (!e.touches || !e.touches[0]) return;
        isDragging = true;
        startX = lastX = e.touches[0].clientX;
        startTime = e.timeStamp;
        stop();
        heroTrack.classList.add('dragging');
      };
      const onTouchMove = (e) => {
        if (!isDragging || !e.touches || !e.touches[0]) return;
        lastX = e.touches[0].clientX;
        const delta = lastX - startX;
        const pct = (-index * 100) + percentFor(delta);
        heroTrack.style.transform = `translateX(${pct}%)`;
        // Prevent vertical scroll only when a horizontal drag is significant
        if (Math.abs(delta) > 6) e.preventDefault();
      };
      const onTouchEnd = (e) => {
        if (!isDragging) return;
        isDragging = false;
        heroTrack.classList.remove('dragging');
        const delta = lastX - startX;
        const dt = Math.max(1, e.timeStamp - startTime);
        const velocity = Math.abs(delta / dt);
        const threshold = (heroTrack.clientWidth || 1) * 0.15;
        if (Math.abs(delta) > threshold || velocity > 0.6) {
          if (delta < 0) next(); else goTo(index - 1);
        } else {
          render();
        }
        start();
      };
      heroTrack.addEventListener('touchstart', onTouchStart, { passive: true });
      heroTrack.addEventListener('touchmove', onTouchMove, { passive: false });
      heroTrack.addEventListener('touchend', onTouchEnd, { passive: true });
      heroTrack.addEventListener('touchcancel', onTouchEnd, { passive: true });
    }
  }

  const dataEl = document.getElementById('site-data');
  if (!dataEl) return;
  try {
    const data = JSON.parse(dataEl.textContent || '{}');

    // Discography removed; releases can be used later if needed

    // Live list
    const liveList = document.getElementById('liveList');
    if (Array.isArray(data.lives) && liveList) {
      liveList.innerHTML = data.lives.map(l => `
        <li>
          <span class="date">${l.date}</span>
          <span class="title">${l.title}</span>
          <span class="place">${l.place}</span>
          <a class="btn" href="${l.link || '#'}" target="_blank" rel="noopener">Info</a>
        </li>
      `).join('');
    }

    // Next live (pick nearest upcoming)
    const nlSection = document.getElementById('nextlive');
    const nlGrid = document.getElementById('nextLiveGrid');
    if (nlGrid && Array.isArray(data.lives)) {
      const today = new Date();
      const upcomingList = data.lives
        .map(l => ({ ...l, d: new Date(l.date) }))
        .filter(l => !isNaN(l.d) && l.d >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      if (upcomingList.length === 0) {
        nlSection.style.display = 'none';
      } else {
        const reserveUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSd36sFU7h1iK3jgBKtYRkpBdD7mRIpKZQDM3tF46ZULJBNBfg/viewform';
        nlGrid.innerHTML = upcomingList.map((l, i) => {
          const fmt = l.d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
          const img = l.image ? `<div class="nl-media"><img src="${l.image}" alt="${(l.title || 'Live')} – artwork" loading="lazy"></div>` : '';
          const metaDate = '';
          const title = '';
          const place = '';
          const reserveBtn = i === 0 ? `<a class="btn primary" href="${reserveUrl}" target="_blank" rel="noopener">チケットを予約</a>` : '';
          const actions = `
            <div class="nl-actions">
              <a class="btn js-nl-detail" href="#" data-img="${l.image || ''}" data-alt="${(l.title || 'Live')} – artwork">詳細を見る</a>
              ${reserveBtn}
            </div>`;
          return `
            <article class="nl-card">
              ${img}
              ${metaDate}
              ${title}
              ${place}
              ${actions}
            </article>
          `;
        }).join('');
        // Enable lightbox for nextlive images
        nlGrid.querySelectorAll('.nl-media img').forEach(img => {
          img.addEventListener('click', () => openLightboxFromEl(img, '#nextlive .nl-media img'));
        });
        // Also open lightbox when clicking "詳細を見る"
        nlGrid.querySelectorAll('a.js-nl-detail').forEach(a => {
          a.addEventListener('click', (e) => {
            e.preventDefault();
            const imgEl = a.closest('article')?.querySelector('.nl-media img');
            if (imgEl) openLightboxFromEl(imgEl, '#nextlive .nl-media img');
          });
        });
      }

      // Gallery images lightbox
      document.querySelectorAll('.gallery-grid img').forEach(img => {
        img.addEventListener('click', () => openLightboxFromEl(img, '#gallery .gallery-grid img'));
      });

      // Lesson image lightbox
      const lessonImg = document.getElementById('lessonImg');
      if (lessonImg) {
        lessonImg.style.cursor = 'zoom-in';
        lessonImg.addEventListener('click', () => openLightboxFromEl(lessonImg, null));
      }
    }
  } catch (e) {
    console.error('Failed to parse site-data JSON', e);
  }
})();
