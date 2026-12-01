const offeredSkillMessage = document.querySelector('#offered-skill-action-message');
const offeredSkillsEmpty = document.querySelector('#offered-skills-empty');

for (const form of document.querySelectorAll('form[data-remove-url]')) {
    const button = form.querySelector('button');
    const card = form.closest('.card');
    const grid = card.parentElement;

    // Removes an offered skill through the API and updates the current list.
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!window.confirm('Remove this skill from your offered skills?')) {
            return;
        }

        button.disabled = true;
        offeredSkillMessage.classList.remove('error');
        offeredSkillMessage.textContent = 'Removing skill…';
        offeredSkillMessage.hidden = false;

        try {
            const response = await fetch(form.dataset.removeUrl, { method: 'DELETE' });

            if (response.status === 401) {
                window.location.assign('/login');
                return;
            }

            if (!response.ok) {
                const result = await response.json();
                offeredSkillMessage.textContent = result.error?.message || 'Could not remove the skill.';
                offeredSkillMessage.classList.add('error');
                return;
            }

            card.remove();
            offeredSkillMessage.textContent = 'Skill removed.';

            if (!grid.querySelector('.card')) {
                grid.hidden = true;
                offeredSkillsEmpty.hidden = false;
            }
        } catch {
            offeredSkillMessage.textContent = 'Could not remove the skill. Please try again.';
            offeredSkillMessage.classList.add('error');
        } finally {
            button.disabled = false;
        }
    });
}
