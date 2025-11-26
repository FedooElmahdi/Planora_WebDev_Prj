/* theme-toggle.js */
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('darkmode-toggle');
  const root = document.documentElement;
  
  // 1. Check saved preference
  const currentTheme = localStorage.getItem('theme');
  if (currentTheme === 'dark') {
    root.classList.add('dark-mode');
  }

  // 2. Handle click
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      root.classList.toggle('dark-mode');
      
      // Save preference
      if (root.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
      } else {
        localStorage.setItem('theme', 'light');
      }
    });
  }
});/**
 * 
 */
