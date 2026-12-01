// Loads the business rules for skill-swap sessions.
const sessionService = require('../services/sessionService');

// Lists sessions for the signed-in participant (req, res, next) → Promise<HTTP response>.
const getAllSessions = async (req, res, next) => {
    try {
        const sessions = await sessionService.getSessionsForUser(req.session?.userId);

        return res.status(200).json(sessions);
    } catch (error) {
        return next(error);
    }
};

// Returns session details to a participant (req, res, next) → Promise<HTTP response>.
const getSessionById = async (req, res, next) => {
    try {
        const session = await sessionService.getSessionById(req.params.id, req.session?.userId);

        return res.status(200).json(session);
    } catch (error) {
        return next(error);
    }
};

// Schedules a session for a signed-in participant in an accepted match (req, res, next) → Promise<HTTP response>.
const createSession = async (req, res, next) => {
    try {
        const session = await sessionService.createSession(
            req.body,
            req.session?.userId
        );

        return res.status(201).json(session);
    } catch (error) {
        return next(error);
    }
};

// update Session Status (req, res, next) → Promise<HTTP response>.
const updateSessionStatus = async (req, res, next) => {
    try {
        const userId = req.session?.userId;

        if (!userId) {
            return res.status(401).json({
                error: {
                    status: 401,
                    message: 'Log in to update a session.'
                }
            });
        }

        const session = await sessionService.updateSessionStatus(
            req.params.id,
            req.body?.status,
            userId
        );

        return res.status(200).json(session);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllSessions,
    getSessionById,
    createSession,
    updateSessionStatus
};
