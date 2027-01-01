// Choose before first paint. Only an explicit user choice overrides dark mode.
(() => {
  const root = document.documentElement;
  function render(theme) {
    const dark = theme !== 'light';
    root.dataset.theme = dark ? 'dark' : 'light';
    const button = document.getElementById('theme');
    if (button) {
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', button.title);
    }
  }
  function restore() {
    let saved;
    try { saved = localStorage.getItem('course-theme'); } catch {}
    render(saved);
  }
  restore();
  addEventListener('pageshow', restore);
  document.addEventListener('DOMContentLoaded', () => {
    render(root.dataset.theme);
    document.getElementById('theme').onclick = () => {
      render(root.dataset.theme === 'dark' ? 'light' : 'dark');
      try { localStorage.setItem('course-theme', root.dataset.theme); } catch {}
    };
  });
})();

// Load the optional course analytics control only on the public site.
if (location.origin === 'https://cloudpreflight.com') {
  const analytics = document.createElement('script');
  analytics.src = '/assets/analytics.js';
  analytics.defer = true;
  document.head.append(analytics);
}
