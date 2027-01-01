document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('themeToggle');

    // Hämta användarens senast sparade tema
    const saveTheme = localStorage.getItem('theme');

    // Återställ Dark Mode om användaren tidigare valt det.
    if (saveTheme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');    
    }

    // Avsluta om temaknappen inte finns på sidan
    if(!toggle) {
        return;
    }


    // Uppdatera knapptexten utifrån aktuellt tema.
    const isInitiallyDark = document.body.classList.contains('dark-mode');
    toggle.textContent =
        isInitiallyDark
            ? '☀️ Light Mode'
            : '🌙 Dark Mode';
    
    // Växla mellan Dark Mode och Light Mode när användaren klickar på knappen.
    toggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');

        // Kontrollera vilket tema som är aktivt efter växlingen
        const isDark = document.body.classList.contains('dark-mode');
    
        // Spara användarens temaval
        localStorage.setItem(
            'theme',
            isDark ? 'dark' : 'light'
        );

        // Uppdatera knappens text.
        toggle.textContent = isDark
                ? '☀️ Light Mode'
                : '🌙 Dark Mode'; 
    });
});