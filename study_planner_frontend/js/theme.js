// theme.js — stable dynamic theme system
(function () {
    if (window.__themeInitialized) return;
    window.__themeInitialized = true;

    // Load previously selected theme
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);

    // Listen when navbar is injected
    document.addEventListener("navbarLoaded", attachThemeButton);

    // Also attach globally (backup)
    document.addEventListener("click", function (e) {
        if (e.target.closest(".theme-btn")) {
            toggleTheme();
        }
    });

    function attachThemeButton() {
        const btn = document.querySelector(".theme-btn");
        if (btn) btn.addEventListener("click", toggleTheme);
    }

    function toggleTheme() {
        const currentTheme = localStorage.getItem("theme") || "light";
        const newTheme = currentTheme === "light" ? "dark" : "light";
        setTheme(newTheme);
    }

    function setTheme(theme) {
        const themeFile = document.querySelector("link.theme");
        if (!themeFile) return;
        themeFile.href = theme === "dark" ? "css/dark.css" : "css/light.css";
        localStorage.setItem("theme", theme);
    }
})();
