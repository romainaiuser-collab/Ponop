document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{const target=document.querySelector(link.getAttribute('href'));if(target){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}));

/* Accessible mobile navigation toggle. */
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-navigation');
  if (!toggle || !nav) return;
  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
  };
  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Fermer le menu');
    }
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
  });
})();



/* Load the hero film only after an explicit user action; retain the poster until then. */
(() => {
  const frame = document.getElementById('ponop-video');
  const playButton = frame?.querySelector('.video-play-button');
  if (!frame || !playButton) return;

  playButton.addEventListener('click', () => {
    if (frame.querySelector('video')) return;

    const video = document.createElement('video');
    video.className = 'before-after-video';
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'Film de présentation Ponop');
    video.setAttribute('poster', '/hero-before-after.png');

    const source = document.createElement('source');
    source.src = '/images/Ponop_spot_V1_1080p.mp4';
    source.type = 'video/mp4';
    video.appendChild(source);

    frame.replaceChildren(video);
    const playback = video.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => {
        /* Native controls remain available if the browser blocks autoplay. */
        video.controls = true;
      });
    }
  });
})();
