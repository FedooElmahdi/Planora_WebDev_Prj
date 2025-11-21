(function () {
  const root = document.documentElement;
  const THEME_KEY = "planora-theme";

  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "dark") {
    root.classList.add("dark-mode");
  }

  const toggleBtn = document.getElementById("darkmode-toggle");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const isDark = root.classList.toggle("dark-mode");
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  });
})();
