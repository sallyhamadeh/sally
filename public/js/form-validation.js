const requiredMessages = {
    name: 'Enter your name.',
    confirm_password: 'Confirm your password.',
    email: 'Enter your email address.',
    password: 'Enter your password.',
    match_id: 'Choose an accepted match.',
    session_date: 'Enter a date and time for the session.',
    session_id: 'Choose a completed session.',
    rating: 'Choose a rating from 1 to 5.'
};

// Checks a field and returns an error message or an empty string (field) → string.
function getFieldError(field) {
    if (field.validity.valueMissing) {
        return requiredMessages[field.id] || 'Complete this field.';
    }

    if (field.type === 'email' && field.validity.typeMismatch) {
        return 'Enter a valid email address.';
    }

    if (field.name === 'name' && !field.value.trim()) {
        return 'Enter your name.';
    }

    if (field.minLength > 0 && field.value.length < field.minLength) {
        return `Use at least ${field.minLength} characters.`;
    }

    if (field.validity.tooLong) {
        return `Use no more than ${field.maxLength} characters.`;
    }

    if (field.name === 'confirm_password') {
        const password = field.form.elements.namedItem('password');

        if (password && field.value !== password.value) {
            return 'Passwords do not match.';
        }
    }

    if (field.id === 'session_date') {
        const sessionTime = new Date(field.value).getTime();

        if (Number.isNaN(sessionTime)) {
            return 'Enter a valid date and time.';
        }

        if (sessionTime <= Date.now()) {
            return 'Choose a date and time in the future.';
        }
    }

    return '';
}

// Updates the inline error and reports whether the field is valid (field, errorMessage element) → boolean.
function validateField(field, errorMessage) {
    const message = getFieldError(field);

    errorMessage.textContent = message;
    errorMessage.hidden = message === '';

    if (message) {
        field.setAttribute('aria-invalid', 'true');
    } else {
        field.removeAttribute('aria-invalid');
    }

    return message === '';
}

for (const form of document.querySelectorAll('form[data-validate]')) {
    const fields = [];

    for (const field of form.querySelectorAll('[required]')) {
        const errorMessage = document.createElement('p');
        errorMessage.id = `${field.id}-error`;
        errorMessage.className = 'error';
        errorMessage.hidden = true;

        field.insertAdjacentElement('afterend', errorMessage);
        const description = field.getAttribute('aria-describedby');
        field.setAttribute('aria-describedby',
            description ? `${description} ${errorMessage.id}` : errorMessage.id
        );
        fields.push({ field, errorMessage });

        // Rechecks a field while the user corrects a visible error.
        field.addEventListener('input', () => {
            if (!errorMessage.hidden) {
                validateField(field, errorMessage);
            }
        });

        if (field.name === 'confirm_password') {
            // Rechecks a field while the user corrects a visible error.
            form.elements.namedItem('password')?.addEventListener('input', () => {
                if (!errorMessage.hidden) {
                    validateField(field, errorMessage);
                }
            });
        }
    }

    // Blocks invalid form submissions and focuses the first invalid field (submit event).
    form.addEventListener('submit', (event) => {
        let firstInvalidField = null;

        for (const { field, errorMessage } of fields) {
            if (!validateField(field, errorMessage) && !firstInvalidField) {
                firstInvalidField = field;
            }
        }

        if (firstInvalidField) {
            event.preventDefault();
            firstInvalidField.focus();
        }
    });

    form.noValidate = true;
}