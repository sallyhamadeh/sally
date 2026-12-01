// Loads the Review model for access to its database table.
const Review = require('../models/Review');
// Loads the Sequelize operator for matching either student in a session.
const { Op } = require('sequelize');

// Finds reviews for sessions the student belongs to (userId ID) → Promise<Review array>.
const findForParticipant = async (userId) => {
    return await Review.findAll({
        include: [{
            association: 'Session',
            attributes: [],
            required: true,
            include: [{
                association: 'Match',
                attributes: [],
                required: true,
                where: { [Op.or]: [{ requester_id: userId }, { partner_id: userId }] }
            }]
        }],
        order: [['review_id', 'ASC']]
    });
};

// Retrieves a review by its ID (reviewId ID) → Promise<Review or null>.
const findById = async (reviewId) => {
    return await Review.findByPk(reviewId);
};

// Retrieves all reviews for a specific session (sessionId ID) → Promise<Review array>.
const findBySessionId = async (sessionId) => {
    return await Review.findAll({
        where: { session_id: sessionId },
        order: [['review_id', 'ASC']]
    });
};

// Retrieves all reviews written by a specific reviewer (reviewerId ID) → Promise<Review array>.
const findByReviewerId = async (reviewerId) => {
    return await Review.findAll({
        where: { reviewer_id: reviewerId },
        order: [['review_id', 'ASC']]
    });
};

// Retrieves a review for a specific session and reviewer (sessionId ID, reviewerId ID) → Promise<Review or null>.
const findBySessionAndReviewer = async (sessionId, reviewerId) => {
    return await Review.findOne({
        where: {
            session_id: sessionId,
            reviewer_id: reviewerId
        }
    });
};

// Creates a new review in the database (reviewData object) → Promise<Review>.
const create = async (reviewData) => {
    return await Review.create(reviewData);
};

// Updates an existing review (review Sequelize model instance, reviewData object) → Promise<Review>.
const update = async (review, reviewData) => {
    return await review.update(reviewData);
};

// Returns null if the review does not exist (reviewId ID) → Promise<Review or null>.
const deleteById = async (reviewId) => {
    const review = await Review.findByPk(reviewId);

    if (!review) {
        return null;
    }

    await review.destroy();
    return review;
};

module.exports = {
    findForParticipant,
    findById,
    findBySessionId,
    findByReviewerId,
    findBySessionAndReviewer,
    create,
    update,
    deleteById
};
