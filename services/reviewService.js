// Loads the database queries for session reviews.
const reviewRepository = require('../repositories/reviewRepository');
// Loads the database queries for skill-swap sessions.
const sessionRepository = require('../repositories/sessionRepository');
// Loads the database queries for skill-swap matches.
const matchRepository = require('../repositories/matchRepository');
// Loads the database queries for user accounts.
const userRepository = require('../repositories/userRepository');
// Loads the session access check used when reading a review.
const sessionService = require('./sessionService');

// Validates an ID and retrieves a review (reviewId ID) → Promise<Review>.
const findReviewById = async (reviewId) => {
    const numericId = Number(reviewId);

    if (!Number.isInteger(numericId) || numericId <= 0) {
        const error = new Error('Invalid review ID.');
        error.statusCode = 400;
        throw error;
    }

    const review = await reviewRepository.findById(numericId);

    if (!review) {
        const error = new Error('Review not found.');
        error.statusCode = 404;
        throw error;
    }

    return review;
};

// Returns the signed-in student ID or throws HTTP 401 (actorId ID) → number.
const requireReviewUserId = (actorId) => {
    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to access reviews.');
        error.statusCode = 401;
        throw error;
    }

    return userId;
};

// Lists reviews for the signed-in student’s sessions (actorId ID) → Promise<Review array>.
const getReviewsForUser = async (actorId) => {
    return await reviewRepository.findForParticipant(requireReviewUserId(actorId));
};

// Retrieves a review for one of its session participants (reviewId ID, actorId ID) → Promise<Review>.
const getReviewById = async (reviewId, actorId) => {
    const userId = requireReviewUserId(actorId);
    const review = await findReviewById(reviewId);
    await sessionService.getSessionById(review.session_id, userId);
    return review;
};

// Creates a review after validating its data and related records (reviewData object) → Promise<Review>.
const createReview = async (reviewData) => {
    if (
        !reviewData ||
        typeof reviewData !== 'object' ||
        Array.isArray(reviewData)
    ) {
        const error = new Error('Review data is required.');
        error.statusCode = 400;
        throw error;
    }

    const sessionId = Number(reviewData.session_id);
    const reviewerId = Number(reviewData.reviewer_id);
    const rating = reviewData.rating;

    if (
        !Number.isInteger(sessionId) || sessionId <= 0 ||
        !Number.isInteger(reviewerId) || reviewerId <= 0
    ) {
        const error = new Error(
            'Valid session ID and reviewer ID are required.'
        );
        error.statusCode = 400;
        throw error;
    }

    if (
        rating === undefined ||
        rating === null ||
        rating === '' ||
        !Number.isInteger(Number(rating)) ||
        Number(rating) < 1 ||
        Number(rating) > 5
    ) {
        const error = new Error(
            'Rating must be an integer from 1 to 5.'
        );
        error.statusCode = 400;
        throw error;
    }

    let comment = null;

    if (
        reviewData.comment !== undefined &&
        reviewData.comment !== null
    ) {
        if (typeof reviewData.comment !== 'string') {
            const error = new Error('Review comment must be text.');
            error.statusCode = 400;
            throw error;
        }

        comment = reviewData.comment.trim() || null;
    }

    const reviewer = await userRepository.findById(reviewerId);

    if (!reviewer) {
        const error = new Error('Reviewer not found.');
        error.statusCode = 404;
        throw error;
    }

    const session = await sessionRepository.findById(sessionId);

    if (!session) {
        const error = new Error('Session not found.');
        error.statusCode = 404;
        throw error;
    }

    if (session.status !== 'completed') {
        const error = new Error(
            'A review can only be submitted for a completed session.'
        );
        error.statusCode = 422;
        throw error;
    }

    const match = await matchRepository.findById(session.match_id);

    if (!match) {
        const error = new Error('Match not found.');
        error.statusCode = 404;
        throw error;
    }

    if (
        Number(match.requester_id) !== reviewerId &&
        Number(match.partner_id) !== reviewerId
    ) {
        const error = new Error(
            'Only users involved in the match can review the session.'
        );
        error.statusCode = 403;
        throw error;
    }

    const existingReview =
        await reviewRepository.findBySessionAndReviewer(
            sessionId,
            reviewerId
        );

    if (existingReview) {
        const error = new Error(
            'This reviewer has already reviewed the session.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await reviewRepository.create({
        session_id: sessionId,
        reviewer_id: reviewerId,
        rating: Number(rating),
        comment
    });
};

module.exports = {
    getReviewsForUser,
    getReviewById,
    createReview
};
