// Loads the business rules for session reviews.
const reviewService = require('../services/reviewService');

// Returns reviews for the signed-in student’s sessions (req, res, next) → Promise<HTTP response>.
const getAllReviews = async (req, res, next) => {
    try {
        const reviews = await reviewService.getReviewsForUser(req.session?.userId);

        return res.status(200).json(reviews);
    } catch (error) {
        return next(error);
    }
};

// Returns a review only to a session participant (req, res, next) → Promise<HTTP response>.
const getReviewById = async (req, res, next) => {
    try {
        const review = await reviewService.getReviewById(req.params.id, req.session?.userId);

        return res.status(200).json(review);
    } catch (error) {
        return next(error);
    }
};

// Creates a review for the signed-in user (req, res, next) → Promise<HTTP response>.
const createReview = async (req, res, next) => {
    try {
        const userId = req.session?.userId;

        if (!userId) {
            return res.status(401).json({
                error: {
                    status: 401,
                    message: 'Log in to write a review.'
                }
            });
        }

        const { session_id, rating, comment } = req.body || {};
        const review = await reviewService.createReview({
            session_id,
            reviewer_id: userId,
            rating,
            comment
        });

        return res.status(201).json(review);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllReviews,
    getReviewById,
    createReview
};
