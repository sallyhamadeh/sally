const form = document.querySelector('#find-matches-form');

if (form) {
    const submitButton = form.querySelector('button[type="submit"]');
    const status = document.querySelector('#match-suggestions-status');
    const results = document.querySelector('#match-suggestions-results');
    const cards = document.querySelector('#match-suggestions-cards');

    // Clears the previous cards and status message → void.
    function clearResults() {
        cards.replaceChildren();
        results.hidden = true;
        status.textContent = '';
        status.classList.remove('error');
    }

    // Fetches reciprocal suggestions and renders the resulting cards (submit event).
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearResults();

        status.textContent = 'Looking for matches…';
        submitButton.disabled = true;

        try {
            const response = await fetch('/api/users/me/suggestions');

            if (response.status === 401) {
                window.location.assign('/login');
                return;
            }

            if (!response.ok) {
                throw new Error(`Suggestions request failed (${response.status})`);
            }

            const suggestions = await response.json();

            if (suggestions.length === 0) {
                status.textContent = 'No matching skill swaps found for you.';
                return;
            }

            for (const suggestion of suggestions) {
                const card = document.createElement('article');
                card.className = 'card match-card';

                const name = document.createElement('h3');
                name.textContent = suggestion.partner_name;

                const learning = document.createElement('p');
                learning.className = 'match-skill';

                const learningLabel = document.createElement('strong');
                learningLabel.textContent = 'You Learn:';
                learning.append(learningLabel, ` ${suggestion.requested_skill_name}`);

                const teaching = document.createElement('p');
                teaching.className = 'match-skill';

                const teachingLabel = document.createElement('strong');
                teachingLabel.textContent = 'You Teach:';
                teaching.append(teachingLabel, ` ${suggestion.offered_skill_name}`);

                const sendForm = document.createElement('form');
                sendForm.dataset.matchAction = 'send';
                sendForm.dataset.partnerId = suggestion.partner_id;
                sendForm.dataset.requestedSkillId = suggestion.requested_skill_id;
                sendForm.dataset.offeredSkillId = suggestion.offered_skill_id;
                sendForm.dataset.partnerName = suggestion.partner_name;
                sendForm.dataset.learningSkillName = suggestion.requested_skill_name;
                sendForm.dataset.teachingSkillName = suggestion.offered_skill_name;

                const sendButton = document.createElement('button');
                sendButton.type = 'submit';
                sendButton.textContent = 'Send Match';

                const sendStatus = document.createElement('p');
                sendStatus.dataset.actionStatus = '';
                sendStatus.setAttribute('role', 'status');

                sendForm.append(sendButton, sendStatus);
                card.append(name, learning, teaching, sendForm);
                cards.append(card);
            }

            results.hidden = false;
            status.textContent = suggestions.length === 1
                ? 'Found 1 suggestion.'
                : `Found ${suggestions.length} suggestions.`;
        } catch {
            status.textContent = 'Could not load suggestions. Please try again.';
            status.classList.add('error');
        } finally {
            submitButton.disabled = false;
        }
    });
}