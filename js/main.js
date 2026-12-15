// Top-bar highlight: as you scroll, the link for the section you're reading lights up.
(function () {
  const links = [...document.querySelectorAll('.site-nav nav a')];
  const sections = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const header = document.querySelector('.site-nav');
  const nav = document.querySelector('.site-nav nav');
  let current = null;

  function update() {
    // The "reading line" sits a third of the way down the visible area, under the top bar.
    const line = header.offsetHeight + (window.innerHeight - header.offsetHeight) / 3;
    let idx = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) idx = i; });
    // At the very bottom of the page, the last section is the one being read.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) idx = sections.length - 1;
    const link = links[idx] || null;
    if (link === current) return;
    links.forEach((a) => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    current = link;
    if (!link) return;
    link.classList.add('active');
    link.setAttribute('aria-current', 'true');
    // Keep the active link visible when the bar scrolls sideways on small screens.
    const l = link.getBoundingClientRect(), n = nav.getBoundingClientRect();
    if (l.left < n.left || l.right > n.right) nav.scrollLeft += l.left - n.left - (n.width - l.width) / 2;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// The Trials of Elle: the start button hands keyboard focus to the game.
(function () {
  const frame = document.getElementById('game-iframe');
  const start = document.getElementById('game-start');
  if (!frame || !start) return;
  const focusGame = () => {
    frame.focus();
    try { frame.contentWindow.focus(); } catch (e) { /* focus still lands on the frame */ }
  };
  start.addEventListener('click', () => {
    start.hidden = true;
    focusGame();
  });
  // Clicking into the game while the overlay is gone also gives it the keys.
  frame.addEventListener('load', () => { if (start.hidden) focusGame(); });
})();
