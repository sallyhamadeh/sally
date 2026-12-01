const sessionForm = document.querySelector('#session-actions-form');

if (sessionForm) {
    const buttons = sessionForm.querySelectorAll('button');
    const sessionStatus = document.querySelector('#session-status');
    const message = document.querySelector('#session-action-message');
    const reviewLink = document.querySelector('#session-review-link');

    // Sends the session action and refreshes its status in place (submit event).
    sessionForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const action = event.submitter?.value;

        if (!['complete', 'cancel'].includes(action)) {
            return;
        }

        const sessionId = encodeURIComponent(sessionForm.dataset.sessionId);

        // Disables each action button while the request is pending.
        buttons.forEach(button => {
            button.disabled = true;
        });

        message.classList.remove('error');
        message.textContent = 'Saving…';

        try {
            const response = await fetch(`/api/sessions/${sessionId}/${action}`, {
                method: 'POST'
            });

            if (response.status === 401) {
                window.location.assign('/login');
                return;
            }

            const result = await response.json();

            if (!response.ok) {
                message.textContent =
                    result.error?.message || 'Could not update the session.';
                message.classList.add('error');
                return;
            }

            sessionStatus.textContent = result.status;
            sessionStatus.dataset.status = result.status;

            message.textContent = result.status === 'completed'
                ? 'Session marked complete.'
                : 'Session cancelled.';

            if (reviewLink && result.status === 'completed') {
                reviewLink.hidden = false;
            }

            sessionForm.remove();
        } catch {
            message.textContent = 'Could not update the session. Please try again.';
            message.classList.add('error');
        } finally {
            // Re-enables each action button when the request finishes.
            buttons.forEach(button => {
                button.disabled = false;
            });
        }
    });
}