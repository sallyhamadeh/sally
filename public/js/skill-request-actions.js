const learningGoalField = document.querySelector('#learning_goal');
const learningGoalHint = document.querySelector('#learning-goal-hint');

if (learningGoalField && learningGoalHint) {
    // Shows the optional note guidance while the field contains text.
    function syncLearningGoalHint() {
        learningGoalHint.hidden = learningGoalField.value.length === 0;
    }

    syncLearningGoalHint();
    learningGoalField.addEventListener('input', syncLearningGoalHint);
}

const cancelRequestButton = document.querySelector('#cancel-skill-request');

if (cancelRequestButton) {
    const requestStatus = document.querySelector('#skill-request-status');
    const message = document.querySelector('#skill-request-action-message');

    // Cancels the request through the API and updates the status badge in place.
    cancelRequestButton.addEventListener('click', async () => {
        cancelRequestButton.disabled = true;
        message.classList.remove('error');
        message.textContent = 'Cancelling request…';
        message.hidden = false;

        try {
            const response = await fetch(cancelRequestButton.dataset.cancelUrl, {
                method: 'PUT'
            });

            if (response.status === 401) {
                window.location.assign('/login');
                return;
            }

            const result = await response.json();

            if (!response.ok) {
                message.textContent = result.error?.message || 'Could not cancel the request.';
                message.classList.add('error');
                return;
            }

            requestStatus.textContent = result.status;
            requestStatus.dataset.status = result.status;
            cancelRequestButton.hidden = true;
            message.textContent = 'Request cancelled.';
        } catch {
            message.textContent = 'Could not cancel the request. Please try again.';
            message.classList.add('error');
        } finally {
            cancelRequestButton.disabled = false;
        }
    });
}
