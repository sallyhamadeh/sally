// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the HTTP handlers for session reviews.
const reviewController = require('../controllers/reviewController');
// Loads the rules for listing, reading, and creating reviews.
const reviewService = require('../services/reviewService');
// Loads the sessions used to find which ones can be reviewed.
const sessionService = require('../services/sessionService');
// Loads the middleware that requires a signed-in user for protected routes.
const requireLogin = require('../middleware/requireLogin');

apiRouter.get('/', reviewController.getAllReviews);

apiRouter.get('/:id', reviewController.getReviewById);

apiRouter.post('/', reviewController.createReview);

// Renders reviews for the signed-in student’s sessions (req, res, next) → HTML or error.
frontendRouter.get('/', async (req, res, next) => {
    try {
        const reviews = await reviewService.getReviewsForUser(req.session.userId);

        return res.render('reviews/index', { reviews });
    } catch (error) {
        return next(error);
    }
});

// Renders the new form (req, res, next) → HTML or redirect.
frontendRouter.get('/new', requireLogin, async (req, res, next) => {
    try {
        const sessions = await sessionService.getSessionsForUser(req.session.userId);
        const completedSessions = sessions.filter(
            // Keeps only completed sessions for the review form (session → boolean).
            session => session.status === 'completed'
        );

        const selectedSessionId = Number(req.query.session_id);

        return res.render('reviews/new', {
            completedSessions,
            selectedSessionId
        });
    } catch (error) {
        return next(error);
    }
});

// Processes the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/', requireLogin, async (req, res, next) => {
    try {
        const { session_id, rating, comment } = req.body || {};
        const review = await reviewService.createReview({
            session_id,
            reviewer_id: req.session.userId,
            rating,
            comment
        });

        return res.redirect(303, `/reviews/${review.review_id}`);
    } catch (error) {
        return next(error);
    }
});

// Renders review details for a session participant (req, res, next) → HTML or error.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        const review = await reviewService.getReviewById(req.params.id, req.session.userId);

        return res.render('reviews/details', { review });
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    frontendRouter
};
