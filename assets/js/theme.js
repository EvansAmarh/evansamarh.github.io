// Adapted from Luka Homepage. See LUKA-LICENSE.md.
(function() {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.hidden = false;

  function setTheme(isDark) {
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.title = label;
    document.querySelector('meta[name="theme-color"]').content = isDark ? '#1a1917' : '#faf9f7';
  }

  setTheme(root.getAttribute('data-theme') === 'dark');

  themeToggle.addEventListener('click', () => {
    const isDark = root.getAttribute('data-theme') !== 'dark';
    setTheme(isDark);
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
  });

  // Listen for system theme changes if no saved preference
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) {
      setTheme(e.matches);
    }
  });
})();
