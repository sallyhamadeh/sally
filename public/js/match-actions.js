// Updates the match badge text and status color (badge element, status string) → void.
function setMatchBadgeStatus(badge, status) {
    badge.textContent = status;
    badge.dataset.status = status;
}

// Builds the name, initial, and optional direction for a match card.
function createMatchCardHeading(partnerName, directionText) {
    const header = document.createElement('div');
    header.className = 'match-card-header';

    const avatar = document.createElement('span');
    avatar.className = 'match-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = Array.from(partnerName.trim())[0]?.toUpperCase() || '?';

    const person = document.createElement('div');
    person.className = 'match-card-person';
    const heading = document.createElement('h3');
    heading.textContent = partnerName;
    person.append(heading);

    if (directionText) {
        const direction = document.createElement('p');
        direction.className = 'match-direction';
        direction.textContent = directionText;
        person.append(direction);
    }

    header.append(avatar, person);
    return header;
}

// Builds the mint learning and teaching panels for a match card.
function createMatchSkillPanels(learningSkillName, teachingSkillName) {
    const panels = document.createElement('dl');
    panels.className = 'match-skill-panels';

    for (const [label, skillName] of [
        ['You Learn', learningSkillName],
        ['You Teach', teachingSkillName]
    ]) {
        const panel = document.createElement('div');
        panel.className = 'match-skill';
        const term = document.createElement('dt');
        term.textContent = label;
        const name = document.createElement('dd');
        name.textContent = skillName;
        panel.append(term, name);
        panels.append(panel);
    }

    return panels;
}

// Adds a newly sent match to the top of My Matches.
function showSentMatch(match, cardDetails) {
    const card = document.createElement('article');
    card.className = 'card match-card';
    card.dataset.matchCard = '';

    const header = createMatchCardHeading(cardDetails.partnerName, 'Sent by You');
    const badge = document.createElement('span');
    badge.className = 'match-status-badge';
    badge.dataset.matchStatus = '';
    setMatchBadgeStatus(badge, match.status);
    header.append(badge);

    const panels = createMatchSkillPanels(cardDetails.learningSkillName, cardDetails.teachingSkillName);
    const actions = document.createElement('div');
    actions.className = 'match-card-actions';
    const details = document.createElement('a');
    details.className = 'button match-button--secondary match-details-link';
    details.href = `/matches/${encodeURIComponent(match.match_id)}`;
    details.textContent = 'View Details';
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    details.append(arrow);
    actions.append(details);
    card.append(header, panels, actions);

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