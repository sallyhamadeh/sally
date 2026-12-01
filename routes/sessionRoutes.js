// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the HTTP handlers for skill-swap sessions.
const sessionController = require('../controllers/sessionController');
// Loads the HTTP handlers for session reviews.
const reviewController = require('../controllers/reviewController');
// Loads the rules for listing, viewing, and scheduling sessions.
const sessionService = require('../services/sessionService');
// Loads accepted matches the student can schedule a session for.
const matchService = require('../services/matchService');
// Loads the middleware that requires a signed-in user for protected routes.
const requireLogin = require('../middleware/requireLogin');

apiRouter.get('/', sessionController.getAllSessions);

apiRouter.get('/:id', sessionController.getSessionById);

apiRouter.post('/', sessionController.createSession);

// Adds a review to the session (req, res, next) → HTTP response.
apiRouter.post('/:id/reviews', (req, res, next) => {
    req.body = req.body || {};
    req.body.session_id = req.params.id;

    return reviewController.createReview(req, res, next);
});

// Marks the session complete (req, res, next) → HTTP response.
apiRouter.post('/:id/complete', (req, res, next) => {
    req.body = req.body || {};
    req.body.status = 'completed';

    return sessionController.updateSessionStatus(req, res, next);
});

// Cancels the session (req, res, next) → HTTP response.
apiRouter.post('/:id/cancel', (req, res, next) => {
    req.body = req.body || {};
    req.body.status = 'cancelled';

    return sessionController.updateSessionStatus(req, res, next);
});

apiRouter.put('/:id/status', sessionController.updateSessionStatus);

// Renders the signed-in student’s sessions (req, res, next) → HTML or error.
frontendRouter.get('/', async (req, res, next) => {
    try {
        const sessions = await sessionService.getSessionsForUser(req.session.userId);

        return res.render('sessions/index', { sessions });
    } catch (error) {
        return next(error);
    }
});

// Renders the new form (req, res, next) → HTML or redirect.
frontendRouter.get('/new', requireLogin, async (req, res, next) => {
    try {
        const matches = await matchService.getMatchesForUser(req.session.userId);
        const acceptedMatches = matches.filter(
            // Checks whether this match was accepted (match → boolean).
            match => match.status === 'accepted'
        );

        const requestedMatchId = Number(req.query.match_id);
        const selectedMatch = acceptedMatches.find(
            // Checks whether this match was preselected (match → boolean).
            match => Number(match.match_id) === requestedMatchId
        );

        return res.render('sessions/new', {
            acceptedMatches,
            selectedMatchId: selectedMatch ? Number(selectedMatch.match_id) : null
        });
    } catch (error) {
        return next(error);
    }
});

// Processes the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/', requireLogin, async (req, res, next) => {
    try {
        await sessionService.createSession(req.body, req.session.userId);

        return res.redirect('/sessions');
    } catch (error) {
        return next(error);
    }
});

// Renders session details for a participant (req, res, next) → HTML or error.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        const session = await sessionService.getSessionById(req.params.id, req.session.userId);

        return res.render('sessions/details', {
            session,
            canUpdateStatus: session.status === 'scheduled'
        });
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    frontendRouter
};
