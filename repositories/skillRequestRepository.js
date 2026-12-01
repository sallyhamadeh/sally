// Loads the SkillRequest model for access to its database table.
const SkillRequest = require('../models/SkillRequest');

// Retrieves all skill requests → Promise<SkillRequest array>.
const findAll = async () => {
    return await SkillRequest.findAll({
        order: [['request_id', 'ASC']]
    });
};

// Retrieves a request by ID (requestId ID) → Promise<SkillRequest or null>.
const findById = async (requestId) => {
    return await SkillRequest.findByPk(requestId);
};

// Retrieves requests belonging to a user (userId ID) → Promise<SkillRequest array>.
const findByUserId = async (userId) => {
    return await SkillRequest.findAll({
        where: { user_id: userId },
        order: [['request_id', 'ASC']]
    });
};

// Retrieves requests for a skill (skillId ID) → Promise<SkillRequest array>.
const findBySkillId = async (skillId) => {
    return await SkillRequest.findAll({
        where: { skill_id: skillId },
        order: [['request_id', 'ASC']]
    });
};

// count By Skill Id (skillId ID) → Promise<number>.
const countBySkillId = async (skillId) => {
    return await SkillRequest.count({
        where: { skill_id: skillId }
    });
};

// Retrieves an active request, optionally locking it in a transaction (userId ID, skillId ID, transaction optional transaction) → Promise<SkillRequest or null>.
const findActiveByUserAndSkill = async (
    userId,
    skillId,
    transaction = null
) => {
    const options = {
        where: {
            user_id: userId,
            skill_id: skillId,
            status: 'active'
        }
    };

    if (transaction) {
        options.transaction = transaction;
        options.lock = transaction.LOCK.UPDATE;
    }

    return await SkillRequest.findOne(options);
};

// Creates a request (requestData object) → Promise<SkillRequest>.
const create = async (requestData) => {
    return await SkillRequest.create(requestData);
};

// Finds the learning note linked to an accepted match and its author (matchId, userId) → Promise<string or null>.
const findLearningGoalForMatch = async (matchId, userId) => {
    const request = await SkillRequest.unscoped().findOne({
        attributes: ['learning_goal'],
        where: { matched_match_id: matchId, user_id: userId, status: 'matched' }
    });

    return request?.learning_goal ?? null;
};

// Updates a request, optionally within a transaction (request Sequelize model instance, requestData object, options optional Sequelize update settings) → Promise<SkillRequest>.
const update = async (request, requestData, options = {}) => {
    return await request.update(requestData, options);
};

// Cancels a request only if its owner and active status still match (requestId ID, userId ID) → Promise<SkillRequest or null>.
const cancelActiveByOwner = async (requestId, userId) => {
    const [, requests] = await SkillRequest.update(
        { status: 'cancelled' },
        {
            where: { request_id: requestId, user_id: userId, status: 'active' },
            returning: ['request_id', 'user_id', 'skill_id', 'status', 'created_at']
        }
    );

    return requests[0] ?? null;
};

// Deletes a request by ID (requestId ID) → Promise<SkillRequest or null>.
const deleteById = async (requestId) => {
    const request = await SkillRequest.findByPk(requestId);

    if (!request) {
        return null;
    }

    await request.destroy();
    return request;
};

module.exports = {
    findAll,
    findById,
    findByUserId,
    findBySkillId,
    countBySkillId,
    findActiveByUserAndSkill,
    create,
    findLearningGoalForMatch,
    update,
    cancelActiveByOwner,
    deleteById
};
