document.addEventListener('DOMContentLoaded', () => {
    const toggle =
        document.getElementById('themeToggle');

    const saveTheme =
        localStorage.getItem('theme');
    if (saveTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if(toggle) {
            toggle.textContent = 
                '☀️ Light Mode';
        }
    }

    if(!toggle) {
        return;
    }

    toggle.addEventListener('click', () => {
        document.body.classList.toggle (
            'dark-mode'
        );
    localStorage.setItem(
        'theme',
        isDark ? 'dark' : 'light'
    );

    toggle.textContent =
        isDark
            ? '☀️ Light Mode'
            : '🌙 Dark Mode'; 
    });
});