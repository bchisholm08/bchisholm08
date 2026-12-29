// Dark mode switch. The saved choice is applied before first paint by the inline
// script in _includes/head.html; this file handles clicks and keeps things in sync.
(() => {
    const KEY = 'theme';
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="color-scheme"]');
    const button = document.querySelector('.theme-switch');
    const system = window.matchMedia('(prefers-color-scheme: dark)');

    const systemTheme = () => (system.matches ? 'dark' : 'light');
    const currentTheme = () => root.dataset.theme || systemTheme();
    const updateButton = () => button.setAttribute('aria-checked', String(currentTheme() === 'dark'));

    // theme: 'light', 'dark', or null to follow the device setting
    function apply(theme) {
        if (theme === 'light' || theme === 'dark') {
            root.dataset.theme = theme;
            meta.content = theme;
        } else {
            delete root.dataset.theme;
            meta.content = 'light dark';
        }
        updateButton();
    }

    button.addEventListener('click', () => {
        const target = currentTheme() === 'dark' ? 'light' : 'dark';
        // Switching back to the device's own setting clears the override.
        const override = target === systemTheme() ? null : target;
        apply(override);
        try {
            if (override) localStorage.setItem(KEY, override);
            else localStorage.removeItem(KEY);
        } catch { /* storage blocked: the choice lasts for this page only */ }
    });

    function applySaved() {
        try { apply(localStorage.getItem(KEY)); } catch { updateButton(); }
    }

    system.addEventListener('change', updateButton);
    // Changed in another tab, or page restored by the back/forward buttons
    window.addEventListener('storage', applySaved);
    window.addEventListener('pageshow', (event) => { if (event.persisted) applySaved(); });

    updateButton();
})();
