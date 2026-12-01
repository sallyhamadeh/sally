// Loads the database queries for skill-swap sessions.
const sessionRepository = require('../repositories/sessionRepository');
// Loads the database queries for skill-swap matches.
const matchRepository = require('../repositories/matchRepository');

// Validates a session ID and retrieves the session (sessionId ID) → Promise<Session>.
const findSessionById = async (sessionId) => {
    const numericSessionId = Number(sessionId);

    if (!Number.isInteger(numericSessionId) || numericSessionId <= 0) {
        const error = new Error('Invalid session ID.');
        error.statusCode = 400;
        throw error;
    }

    const session = await sessionRepository.findById(numericSessionId);

    if (!session) {
        const error = new Error('Session not found.');
        error.statusCode = 404;
        throw error;
    }

    return session;
};

// Returns the signed-in student ID or throws HTTP 401 (actorId ID) → number.
const requireSessionUserId = (actorId) => {
    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to access sessions.');
        error.statusCode = 401;
        throw error;
    }

    return userId;
};

// Lists sessions for the signed-in participant, including past statuses (actorId ID) → Promise<Session array>.
const getSessionsForUser = async (actorId) => {
    return await sessionRepository.findForParticipant(requireSessionUserId(actorId));
};

// Retrieves a session only for a participant (sessionId ID, actorId ID) → Promise<Session>.
const getSessionById = async (sessionId, actorId) => {
    const userId = requireSessionUserId(actorId);
    const session = await findSessionById(sessionId);
    const match = await matchRepository.findById(session.match_id);

    if (!match) {
        const error = new Error('The session match was not found.');
        error.statusCode = 404;
        throw error;
    }

    if (Number(match.requester_id) !== userId && Number(match.partner_id) !== userId) {
        const error = new Error('Only participants can access this session.');
        error.statusCode = 403;
        throw error;
    }

    return session;
};

// Schedules a session for a participant in an accepted match (sessionData object, actorId number) → Promise<Session>.
const createSession = async (sessionData, actorId) => {
    if (!Number.isInteger(actorId) || actorId <= 0) {
        const error = new Error('Log in to schedule a session.');
        error.statusCode = 401;
        throw error;
    }

    if (
        !sessionData ||
        typeof sessionData !== 'object' ||
        Array.isArray(sessionData)
    ) {
        const error = new Error('Session data is required.');
        error.statusCode = 400;
        throw error;
    }

    const matchId = Number(sessionData.match_id);

    if (!Number.isInteger(matchId) || matchId <= 0) {
        const error = new Error('A valid match ID is required.');
        error.statusCode = 400;
        throw error;
    }

    if (
        typeof sessionData.session_date !== 'string' ||
        sessionData.session_date.trim() === ''
    ) {
        const error = new Error('A valid session date is required.');
        error.statusCode = 400;
        throw error;
    }

    const parsedDate = new Date(sessionData.session_date);

    if (Number.isNaN(parsedDate.getTime())) {
        const error = new Error('Invalid session date.');
        error.statusCode = 400;
        throw error;
    }

    if (parsedDate <= new Date()) {
        const error = new Error('The session date must be in the future.');
        error.statusCode = 422;
        throw error;
    }

    let notes = null;

    if (sessionData.notes !== undefined && sessionData.notes !== null) {
        if (typeof sessionData.notes !== 'string') {
            const error = new Error('Session notes must be text.');
            error.statusCode = 400;
            throw error;
        }

        notes = sessionData.notes.trim() || null;
    }

    const match = await matchRepository.findById(matchId);

    if (!match) {
        const error = new Error('Match not found.');
        error.statusCode = 404;
        throw error;
    }

    if (
        Number(match.requester_id) !== actorId &&
        Number(match.partner_id) !== actorId
    ) {
        const error = new Error(
            'Only participants in this match can schedule a session.'
        );
        error.statusCode = 403;
        throw error;
    }

    if (match.status !== 'accepted') {
        const error = new Error(
            'A session can only be created for an accepted match.'
        );
        error.statusCode = 422;
        throw error;
    }

    return await sessionRepository.create({
        match_id: matchId,
        session_date: parsedDate,
        notes,
        status: 'scheduled'
    });
};

// Updates a scheduled session for one of its participants (sessionId ID, status string, actorId ID) → Promise<Session>.
const updateSessionStatus = async (sessionId, status, actorId) => {
    const session = await getSessionById(sessionId, actorId);

    if (
        typeof status !== 'string' ||
        !['completed', 'cancelled'].includes(status)
    ) {
        const error = new Error(
            'Session status must be completed or cancelled.'
        );
        error.statusCode = 400;
        throw error;
    }

    if (session.status !== 'scheduled') {
        const error = new Error(
            'Only scheduled sessions can be completed or cancelled.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await sessionRepository.update(session, { status });
};

module.exports = {
    getSessionsForUser,
    getSessionById,
    createSession,
    updateSessionStatus
};
