// Loads the database queries for requests for skills.
const skillRequestRepository = require('../repositories/skillRequestRepository');
// Loads the database queries for user accounts.
const userRepository = require('../repositories/userRepository');
// Loads the database queries for skills.
const skillRepository = require('../repositories/skillRepository');
// Loads the database queries for users’ offered skills.
const userSkillRepository = require('../repositories/userSkillRepository');

// Validates an ID and retrieves a record (id ID, repository object with findById, invalidIdMessage string, notFoundMessage string) → Promise<record>.
const findRecordById = async (
    id,
    repository,
    invalidIdMessage,
    notFoundMessage
) => {
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
        const error = new Error(invalidIdMessage);
        error.statusCode = 400;
        throw error;
    }

    const record = await repository.findById(numericId);

    if (!record) {
        const error = new Error(notFoundMessage);
        error.statusCode = 404;
        throw error;
    }

    return record;
};

// Retrieves all skill requests → Promise<SkillRequest array>.
const getAllSkillRequests = async () => {
    return await skillRequestRepository.findAll();
};

// Retrieves requests belonging to a user (userId ID) → Promise<SkillRequest array>.
const getSkillRequestsByUserId = async (userId) => {
    const user = await findRecordById(
        userId,
        userRepository,
        'Invalid user ID.',
        'User not found.'
    );

    return await skillRequestRepository.findByUserId(user.user_id);
};

// Retrieves one request by ID (requestId ID) → Promise<SkillRequest>.
const getSkillRequestById = async (requestId) => {
    return await findRecordById(
        requestId,
        skillRequestRepository,
        'Invalid request ID.',
        'Skill request not found.'
    );
};

// Creates a request for the signed-in student (requestData object, actorId ID) → Promise<SkillRequest>.
const createSkillRequest = async (requestData, actorId) => {
    if (
        !requestData ||
        typeof requestData !== 'object' ||
        Array.isArray(requestData)
    ) {
        const error = new Error('Skill request data is required.');
        error.statusCode = 400;
        throw error;
    }

    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to create a skill request.');
        error.statusCode = 401;
        throw error;
    }

    if (Object.hasOwn(requestData, 'user_id')) {
        const submittedUserId = requestData.user_id;

        if (
            !['string', 'number'].includes(typeof submittedUserId) ||
            Number(submittedUserId) !== userId
        ) {
            const error = new Error('You can only create a skill request for yourself.');
            error.statusCode = 403;
            throw error;
        }
    }

    const skillId = Number(requestData.skill_id);
    const submittedGoal = requestData.learning_goal;

    if (submittedGoal != null && (typeof submittedGoal !== 'string' || submittedGoal.length > 500)) {
        const error = new Error('Your learning note must be text and no more than 500 characters.');
        error.statusCode = 400;
        throw error;
    }

    const learningGoal = submittedGoal?.trim() || null;

    if (!Number.isInteger(skillId) || skillId <= 0) {
        const error = new Error('A valid skill ID is required.');
        error.statusCode = 400;
        throw error;
    }

    const user = await findRecordById(
        userId,
        userRepository,
        'Invalid user ID.',
        'User not found.'
    );

    const skill = await findRecordById(
        skillId,
        skillRepository,
        'Invalid skill ID.',
        'Skill not found.'
    );

    const offeredSkill =
        await userSkillRepository.findByUserAndSkill(
            user.user_id,
            skill.skill_id
        );

    if (offeredSkill) {
        const error = new Error(
            'You cannot request a skill you already offer.'
        );
        error.statusCode = 422;
        throw error;
    }

    const existingRequests =
        await skillRequestRepository.findByUserId(user.user_id);

    const duplicateRequest = existingRequests.some(
        // Checks for an active or matched request for the same skill (request → boolean).
        request =>
            Number(request.skill_id) === Number(skill.skill_id) &&
            ['active', 'matched'].includes(request.status)
    );

    if (duplicateRequest) {
        const error = new Error(
            'An active or matched request for this skill already exists.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await skillRequestRepository.create({
        user_id: user.user_id,
        skill_id: skill.skill_id,
        learning_goal: learningGoal,
        status: 'active'
    });
};

// Cancels an active request for its owner (requestId ID, actorId ID) → Promise<SkillRequest>.
const cancelSkillRequest = async (requestId, actorId) => {
    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to cancel a skill request.');
        error.statusCode = 401;
        throw error;
    }

    const request = await getSkillRequestById(requestId);

    if (Number(request.user_id) !== userId) {
        const error = new Error('You can only cancel your own skill request.');
        error.statusCode = 403;
        throw error;
    }

    const cancelledRequest = await skillRequestRepository.cancelActiveByOwner(
        request.request_id,
        userId
    );

    if (!cancelledRequest) {
        const error = new Error(
            'Only active skill requests can be cancelled.'
        );
        error.statusCode = 422;
        throw error;
    }

    return cancelledRequest;
};

module.exports = {
    getAllSkillRequests,
    getSkillRequestsByUserId,
    getSkillRequestById,
    createSkillRequest,
    cancelSkillRequest
};
