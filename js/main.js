// Highlights the nav link for the section currently on screen.
(function () {
  const links = document.querySelectorAll('.site-nav nav a');
  const byId = {};
  links.forEach((a) => { byId[a.getAttribute('href').slice(1)] = a; });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.remove('active'));
      const link = byId[entry.target.id];
      if (link) {
        link.classList.add('active');
        const nav = link.closest('nav');
        const l = link.getBoundingClientRect(), n = nav.getBoundingClientRect();
        nav.scrollLeft += l.left - n.left - (n.width - l.width) / 2;
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));
})();
