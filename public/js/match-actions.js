// Updates the match badge text and status color (badge element, status string) → void.
function setMatchBadgeStatus(badge, status) {
    badge.textContent = status;
    badge.dataset.status = status;
}

// Builds a skill line with a bold label (label string, skillName string) → paragraph element.
function createMatchSkillLine(label, skillName) {
    const line = document.createElement('p');
    line.className = 'match-skill';

    const labelText = document.createElement('strong');
    labelText.textContent = label;
    line.append(labelText, ` ${skillName}`);

    return line;
}

// Adds a newly sent match to the top of My matches (match object, cardDetails DOMStringMap) → void.
function showSentMatch(match, cardDetails) {
    const card = document.createElement('article');
    card.className = 'card match-card';
    card.dataset.matchCard = '';

    const header = document.createElement('div');
    header.className = 'match-card-header';

    const heading = document.createElement('h3');
    heading.textContent = cardDetails.partnerName;

    const badge = document.createElement('span');
    badge.className = 'match-status-badge';
    badge.dataset.matchStatus = '';
    setMatchBadgeStatus(badge, match.status);

    const learning = createMatchSkillLine('You Learn:', cardDetails.learningSkillName);
    const teaching = createMatchSkillLine('You Teach:', cardDetails.teachingSkillName);

    const direction = document.createElement('p');
    direction.className = 'match-direction';
    direction.textContent = 'Sent by You';

    const details = document.createElement('a');
    details.className = 'match-details-link';
    details.href = `/matches/${encodeURIComponent(match.match_id)}`;
    details.textContent = 'View Details';

    header.append(heading, badge);
    card.append(header, learning, teaching, direction, details);

    document.querySelector('#existing-matches').prepend(card);
    document.querySelector('#no-existing-matches').hidden = true;
}

// Moves an accepted or rejected request into My matches (responseForm element, status string) → void.
function moveResolvedMatch(responseForm, status) {
    const card = responseForm.closest('[data-match-card]');
    const badge = card.querySelector('[data-match-status]');
    const incomingMatches = document.querySelector('#incoming-matches');
    const otherMatches = document.querySelector('#existing-matches');

    setMatchBadgeStatus(badge, status);
    responseForm.remove();
    otherMatches.prepend(card);

    document.querySelector('#no-existing-matches').hidden = true;
    document.querySelector('#no-incoming-matches').hidden =
        incomingMatches.children.length > 0;

    document.querySelector('#incoming-match-status').textContent =
        status === 'accepted'
            ? 'Match accepted. You can find it under My matches.'
            : 'Match rejected. You can find it under My matches.';
}

// Sends the match action and updates its card without a reload (submit event).
document.addEventListener('submit', async (event) => {
    const actionForm = event.target;

    if (!(actionForm instanceof HTMLFormElement) ||
        !actionForm.matches('[data-match-action]')) {
        return;
    }

    event.preventDefault();

    const isSending = actionForm.dataset.matchAction === 'send';
    const responseAction = event.submitter?.value;

    if (!isSending && !['accept', 'reject'].includes(responseAction)) {
        return;
    }

    const buttons = actionForm.querySelectorAll('button');
    const message = actionForm.querySelector('[data-action-status]');

    const url = isSending
        ? '/api/matches'
        : `/api/matches/${encodeURIComponent(actionForm.dataset.matchId)}/${responseAction}`;

    const body = isSending
        ? {
            partner_id: Number(actionForm.dataset.partnerId),
            requested_skill_id: Number(actionForm.dataset.requestedSkillId),
            offered_skill_id: Number(actionForm.dataset.offeredSkillId)
        }
        : {};

    // Disables each action button while the request is pending.
    buttons.forEach(button => {
        button.disabled = true;
    });

    message.classList.remove('error');
    message.textContent = 'Saving…';

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (response.status === 401) {
            window.location.assign('/login');
            return;
        }

        const result = await response.json();

        if (!response.ok) {
            message.textContent = result.error?.message || 'Could not save the match.';
            message.classList.add('error');
            return;
        }

        if (isSending) {
            showSentMatch(result, actionForm.dataset);
            message.textContent = 'Match request sent.';
            // Removes each action button after success.
            buttons.forEach(button => button.remove());
        } else {
            moveResolvedMatch(actionForm, result.status);
        }
    } catch {
        message.textContent = 'Could not save the match. Please try again.';
        message.classList.add('error');
    } finally {
        // Re-enables each action button when the request finishes.
        buttons.forEach(button => {
            button.disabled = false;
        });
    }
});