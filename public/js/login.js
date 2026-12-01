for (const showPassword of document.querySelectorAll('.login-password-toggle input[aria-controls]')) {
    const passwordField = document.getElementById(showPassword.getAttribute('aria-controls'));
    const passwordToggle = showPassword.closest('label');

    if (!passwordField || !passwordToggle) {
        continue;
    }

    const passwordHint = passwordField.closest('.login-field')?.querySelector('[data-password-hint]');

    // Shows the toggle and optional hint while the password field contains text.
    function syncPasswordControls() {
        const isEmpty = passwordField.value.length === 0;
        passwordToggle.hidden = isEmpty;

        if (passwordHint) {
            passwordHint.hidden = isEmpty;
        }

        if (isEmpty) {
            showPassword.checked = false;
            passwordField.type = 'password';
        }
    }

    syncPasswordControls();
    passwordField.addEventListener('input', syncPasswordControls);

    // Toggles the password between masked and visible text.
    showPassword.addEventListener('change', () => {
        passwordField.type = showPassword.checked ? 'text' : 'password';
    });
}
