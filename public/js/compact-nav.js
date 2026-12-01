(() => {
    const navigation = document.querySelector('.compact-nav');
    const menuToggle = navigation.querySelector('.compact-nav-toggle');

    navigation.classList.add('compact-nav--enhanced');
    menuToggle.hidden = false;

    // Opens or closes the page navigation on narrow screens.
    menuToggle.addEventListener('click', () => {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    // Closes the menu with Escape and returns focus to its button.
    navigation.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menuToggle.offsetWidth > 0 &&
            menuToggle.getAttribute('aria-expanded') === 'true') {
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.focus();
        }
    });
})();
