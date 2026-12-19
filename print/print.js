(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Deep links should land at once; smooth scrolling is for clicks inside the page.
  if (location.hash) {
    document.documentElement.style.scrollBehavior = 'auto';
    window.addEventListener('load', () => {
      window.requestAnimationFrame(() => { document.documentElement.style.scrollBehavior = ''; });
    }, { once: true });
  }

  // Prototype screenshots: accessible tabs with arrow-key navigation.
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

    const select = (index, focusTab) => {
      const tab = tabs[index];
      if (!tab) return;
      tabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== tab.getAttribute('aria-controls');
      });
      if (focusTab) tab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index, false));
      tab.addEventListener('keydown', (event) => {
        let next = index;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        select(next, true);
      });
    });

    if (tabs.length) select(Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')), false);
  });

  // Soft reveal below the fold. The page is visible by default, so if this
  // script fails (or JS is disabled) nothing is hidden.
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (items.length) {
      document.documentElement.classList.add('reveal-on');
      const reveal = new IntersectionObserver((entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
      items.forEach((item) => reveal.observe(item));
    }
  }
})();
