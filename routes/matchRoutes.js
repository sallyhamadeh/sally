// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the HTTP handlers for skill-swap matches.
const matchController = require('../controllers/matchController');
// Loads the HTTP handlers for skill-swap sessions.
const sessionController = require('../controllers/sessionController');
// Loads the business rules for skill-swap matches.
const matchService = require('../services/matchService');

apiRouter.get('/', matchController.getMyMatches);

apiRouter.get('/:id/resources', matchController.getMatchResources);

apiRouter.get('/:id', matchController.getMatchById);

apiRouter.post('/', matchController.createMatch);

// Schedules a session for the match (req, res, next) → HTTP response.
apiRouter.post('/:id/sessions', (req, res, next) => {
    req.body = req.body || {};
    req.body.match_id = req.params.id;

    return sessionController.createSession(req, res, next);
});

// Accepts the pending match (req, res, next) → HTTP response.
apiRouter.post('/:id/accept', (req, res, next) => {
    req.body = req.body || {};
    req.body.response = 'accepted';

    return matchController.respondToMatch(req, res, next);
});

// Rejects the pending match (req, res, next) → HTTP response.
apiRouter.post('/:id/reject', (req, res, next) => {
    req.body = req.body || {};
    req.body.response = 'rejected';

    return matchController.respondToMatch(req, res, next);
});

apiRouter.put('/:id/respond', matchController.respondToMatch);

// Renders incoming and other matches for the signed-in participant (req, res, next) → HTML or error.
frontendRouter.get('/', async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        const matches = await matchService.getMatchesForPage(req.session.userId);

        return res.render('matches/index', {
            // Keeps incoming matches waiting for a response (match → boolean).
            incomingMatches: matches.filter(match => match.needsResponse),
            // Keeps matches that do not need a response (match → boolean).
            otherMatches: matches.filter(match => !match.needsResponse)
        });
    } catch (error) {
        return next(error);
    }
});

// Renders match details for a participant (req, res, next) → HTML or error.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        const details = await matchService.getMatchDetailsForUser(
            req.params.id,
            req.session.userId
        );

        return res.render('matches/details', details);
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    frontendRouter
};
