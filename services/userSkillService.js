// Loads the database queries for users’ offered skills.
const userSkillRepository = require('../repositories/userSkillRepository');
// Loads the database queries for user accounts.
const userRepository = require('../repositories/userRepository');
// Loads the database queries for skills.
const skillRepository = require('../repositories/skillRepository');
// Loads the database queries for requests for skills.
const skillRequestRepository = require('../repositories/skillRequestRepository');
// Loads the database queries for skill-swap matches.
const matchRepository = require('../repositories/matchRepository');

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

// Retrieves all user-skill records → Promise<UserSkill array>.
const getAllUserSkills = async () => {
    return await userSkillRepository.findAll();
};

// Retrieves the skills associated with a user (userId ID) → Promise<UserSkill array>.
const getUserSkillsByUserId = async (userId) => {
    const user = await findRecordById(
        userId,
        userRepository,
        'Invalid user ID.',
        'User not found.'
    );

    return await userSkillRepository.findByUserId(user.user_id);
};

// Retrieves a user-skill record by ID (userSkillId ID) → Promise<UserSkill>.
const getUserSkillById = async (userSkillId) => {
    return await findRecordById(
        userSkillId,
        userSkillRepository,
        'Invalid user-skill ID.',
        'User skill not found.'
    );
};

// Returns the signed-in owner ID or throws HTTP 401 or 403 (actorId ID, targetUserId ID) → number.
const requireSkillOwner = (actorId, targetUserId = actorId) => {
    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to change offered skills.');
        error.statusCode = 401;
        throw error;
    }

    if (
        !['number', 'string'].includes(typeof targetUserId) ||
        Number(targetUserId) !== userId
    ) {
        const error = new Error('You can only change your own offered skills.');
        error.statusCode = 403;
        throw error;
    }

    return userId;
};

// Adds an offered skill for the signed-in student (userSkillData object, actorId ID) → Promise<UserSkill>.
const addSkillToUser = async (userSkillData, actorId) => {
    if (
        !userSkillData ||
        typeof userSkillData !== 'object' ||
        Array.isArray(userSkillData)
    ) {
        const error = new Error('User-skill data is required.');
        error.statusCode = 400;
        throw error;
    }

    const userId = requireSkillOwner(actorId, userSkillData.user_id);
    const skillId = Number(userSkillData.skill_id);
    const level = userSkillData.level;

    if (!Number.isInteger(skillId) || skillId <= 0) {
        const error = new Error('A valid skill ID is required.');
        error.statusCode = 400;
        throw error;
    }

    if (!['beginner', 'intermediate', 'advanced'].includes(level)) {
        const error = new Error(
            'Level must be beginner, intermediate, or advanced.'
        );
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

    const existingUserSkill =
        await userSkillRepository.findByUserAndSkill(
            user.user_id,
            skill.skill_id
        );

    if (existingUserSkill) {
        const error = new Error(
            'This user already has this skill.'
        );
        error.statusCode = 409;
        throw error;
    }

    const userRequests =
        await skillRequestRepository.findByUserId(user.user_id);

    const conflictingRequest = userRequests.find(
        // Checks whether an active or matched request uses this skill (request → boolean).
        request =>
            Number(request.skill_id) === Number(skill.skill_id) &&
            ['active', 'matched'].includes(request.status)
    );

    if (conflictingRequest) {
        const error = new Error(
            'You cannot offer a skill that you are already requesting.'
        );
        error.statusCode = 422;
        throw error;
    }

    return await userSkillRepository.create({
        user_id: user.user_id,
        skill_id: skill.skill_id,
        level
    });
};

// Removes an owner’s offered skill unless an active swap uses it (userSkillId ID, actorId ID) → Promise<UserSkill or null>.
const deleteUserSkill = async (userSkillId, actorId) => {
    const userId = requireSkillOwner(actorId);
    const userSkill = await getUserSkillById(userSkillId);
    requireSkillOwner(userId, userSkill.user_id);

    const skillId = Number(userSkill.skill_id);

    const userRequests =
        await skillRequestRepository.findByUserId(userId);

    const hasConflictingRequest = userRequests.some(
        // Checks whether an active or matched request uses this skill (request → boolean).
        request =>
            Number(request.skill_id) === skillId &&
            ['active', 'matched'].includes(request.status)
    );

    if (hasConflictingRequest) {
        const error = new Error(
            'Cannot remove this skill while you have an active or matched request for it.'
        );
        error.statusCode = 422;
        throw error;
    }

    const requestedMatches =
        await matchRepository.findByRequesterId(userId);

    const receivedMatches =
        await matchRepository.findByPartnerId(userId);

    const allMatches = [...requestedMatches, ...receivedMatches];

    const hasActiveMatch = allMatches.some(
        // Checks whether a pending or accepted match uses this skill (match → boolean).
        match =>
            ['pending', 'accepted'].includes(match.status) &&
            (
                Number(match.requested_skill_id) === skillId ||
                Number(match.offered_skill_id) === skillId
            )
    );

    if (hasActiveMatch) {
        const error = new Error(
            'Cannot remove this skill while it is involved in a pending or accepted match.'
        );
        error.statusCode = 422;
        throw error;
    }

    return await userSkillRepository.deleteById(
        userSkill.user_skill_id
    );
};


// Adds an offered skill if the URL targets the signed-in student (userId ID, skillId ID, level string, actorId ID) → Promise<UserSkill>.
const addOfferedSkill = async (userId, skillId, level, actorId) => {
    return await addSkillToUser({
        user_id: userId,
        skill_id: skillId,
        level
    }, actorId);
};

// Retrieves all skills offered by a specific user (userId ID) → Promise<UserSkill array>.
const getOfferedSkills = async (userId) => {
    return await getUserSkillsByUserId(userId);
};

// Removes an offered skill if the URL targets the signed-in student (userId ID, skillId ID, actorId ID) → Promise<UserSkill or null>.
const removeOfferedSkill = async (userId, skillId, actorId) => {
    const ownerId = requireSkillOwner(actorId, userId);
    const user = await findRecordById(
        ownerId,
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

    const userSkill = await userSkillRepository.findByUserAndSkill(
        user.user_id,
        skill.skill_id
    );

    if (!userSkill) {
        const error = new Error(
            'This user does not offer this skill.'
        );
        error.statusCode = 404;
        throw error;
    }

    return await deleteUserSkill(userSkill.user_skill_id, ownerId);
};

module.exports = {
    getAllUserSkills,
    getUserSkillsByUserId,
    getUserSkillById,
    addSkillToUser,
    deleteUserSkill,
    addOfferedSkill,
    getOfferedSkills,
    removeOfferedSkill
};
