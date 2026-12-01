// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');
// Loads the SELECT query type for the reciprocal-match query.
const { QueryTypes } = require('sequelize');

// Loads the database queries for skill-swap matches.
const matchRepository = require('../repositories/matchRepository');
// Loads the database queries for user accounts.
const userRepository = require('../repositories/userRepository');
// Loads the database queries for skills.
const skillRepository = require('../repositories/skillRepository');
// Loads the database queries for users’ offered skills.
const userSkillRepository = require('../repositories/userSkillRepository');
// Loads the database queries for requests for skills.
const skillRequestRepository = require('../repositories/skillRequestRepository');

// Validates an ID and retrieves the corresponding record (id ID, repository object, invalidIdMessage string, notFoundMessage string) → Promise<record>.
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

// Returns the signed-in student ID or throws HTTP 401 (actorId ID) → number.
const requireMatchUserId = (actorId) => {
    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to view your matches.');
        error.statusCode = 401;
        throw error;
    }

    return userId;
};

// Lists the signed-in student’s matches (actorId ID, requestedUserId optional ID) → Promise<Match array>.
const getMatchesForUser = async (actorId, requestedUserId = actorId) => {
    const userId = requireMatchUserId(actorId);
    const targetUserId = Number(requestedUserId);

    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
        const error = new Error('Invalid user ID.');
        error.statusCode = 400;
        throw error;
    }

    if (targetUserId !== userId) {
        const error = new Error('You can only view your own match list.');
        error.statusCode = 403;
        throw error;
    }

    return await matchRepository.findForParticipant(userId);
};

// Prepares match cards from the signed-in student's perspective (userId number) → Promise<match card array>.
const getMatchesForPage = async (actorId) => {
    const userId = requireMatchUserId(actorId);
    const matches = await matchRepository.findForMatchesPage(userId);

    // Builds a card from the signed-in participant’s perspective (match → card).
    return matches.map(match => {
        const isOutgoing = Number(match.requester_id) === userId;

        return {
            matchId: match.match_id,
            status: match.status,
            isOutgoing,
            needsResponse: !isOutgoing && match.status === 'pending',
            partnerName: isOutgoing ? match.partner.name : match.requester.name,
            learningSkillName: isOutgoing
                ? match.requestedSkill.name
                : match.offeredSkill.name,
            teachingSkillName: isOutgoing
                ? match.offeredSkill.name
                : match.requestedSkill.name
        };
    });
};

// Retrieves reciprocal suggestions without creating matches (userId ID) → Promise<suggestion array>.
const getMatchSuggestions = async (userId) => {
    const user = await findRecordById(
        userId,
        userRepository,
        'Invalid user ID.',
        'User not found.'
    );

    return await sequelize.query(
        `SELECT DISTINCT
            partner.user_id AS partner_id,
            partner.name AS partner_name,
            partner.email AS partner_email,
            requested_skill.skill_id AS requested_skill_id,
            requested_skill.name AS requested_skill_name,
            offered_skill.skill_id AS offered_skill_id,
            offered_skill.name AS offered_skill_name
        FROM skill_requests AS requester_request
        JOIN skills AS requested_skill
            ON requested_skill.skill_id = requester_request.skill_id
        JOIN user_skills AS partner_offer
            ON partner_offer.skill_id = requester_request.skill_id
            AND partner_offer.user_id <> requester_request.user_id
        JOIN users AS partner
            ON partner.user_id = partner_offer.user_id
        JOIN skill_requests AS partner_request
            ON partner_request.user_id = partner.user_id
            AND partner_request.status = 'active'
        JOIN user_skills AS requester_offer
            ON requester_offer.user_id = requester_request.user_id
            AND requester_offer.skill_id = partner_request.skill_id
        JOIN skills AS offered_skill
            ON offered_skill.skill_id = partner_request.skill_id
        WHERE requester_request.user_id = :userId
            AND requester_request.status = 'active'
        ORDER BY
            partner.user_id,
            requested_skill.name,
            offered_skill.name`,
        {
            replacements: { userId: user.user_id },
            type: QueryTypes.SELECT
        }
    );
};

// Retrieves one match only for a participant (matchId ID, actorId ID) → Promise<Match>.
const getMatchById = async (matchId, actorId) => {
    const userId = requireMatchUserId(actorId);
    const match = await findRecordById(
        matchId,
        matchRepository,
        'Invalid match ID.',
        'Match not found.'
    );

    if (Number(match.requester_id) !== userId && Number(match.partner_id) !== userId) {
        const error = new Error('Only participants can view this match.');
        error.statusCode = 403;
        throw error;
    }

    return match;
};

// Retrieves match details from the signed-in participant's perspective (matchId ID, userId number) → Promise<match and preparation details>.
const getMatchDetailsForUser = async (matchId, userId) => {
    const match = await getMatchById(matchId, userId);
    const isRequester = Number(match.requester_id) === Number(userId);

    if (match.status !== 'accepted') {
        return { match, preparation: null };
    }

    const [requestedSkill, offeredSkill, partnerLearningGoal] = await Promise.all([
        findRecordById(
            match.requested_skill_id,
            skillRepository,
            'Invalid requested skill ID.',
            'Requested skill not found.'
        ),
        findRecordById(
            match.offered_skill_id,
            skillRepository,
            'Invalid offered skill ID.',
            'Offered skill not found.'
        ),
        skillRequestRepository.findLearningGoalForMatch(
            match.match_id,
            isRequester ? match.partner_id : match.requester_id
        )
    ]);

    return {
        match,
        preparation: {
            learningSkillName: isRequester ? requestedSkill.name : offeredSkill.name,
            teachingSkillName: isRequester ? offeredSkill.name : requestedSkill.name,
            partnerLearningGoal
        }
    };
};

// Creates a pending match after validating both users and their skills (matchData object) → Promise<Match>.
const createMatch = async (matchData) => {
    if (
        !matchData ||
        typeof matchData !== 'object' ||
        Array.isArray(matchData)
    ) {
        const error = new Error('Match data is required.');
        error.statusCode = 400;
        throw error;
    }

    const requesterId = Number(matchData.requester_id);
    const partnerId = Number(matchData.partner_id);
    const requestedSkillId = Number(matchData.requested_skill_id);
    const offeredSkillId = Number(matchData.offered_skill_id);

    if (
        !Number.isInteger(requesterId) || requesterId <= 0 ||
        !Number.isInteger(partnerId) || partnerId <= 0 ||
        !Number.isInteger(requestedSkillId) || requestedSkillId <= 0 ||
        !Number.isInteger(offeredSkillId) || offeredSkillId <= 0
    ) {
        const error = new Error(
            'Valid user IDs and skill IDs are required.'
        );
        error.statusCode = 400;
        throw error;
    }

    if (requesterId === partnerId) {
        const error = new Error(
            'A user cannot create a match with themselves.'
        );
        error.statusCode = 422;
        throw error;
    }

    if (requestedSkillId === offeredSkillId) {
        const error = new Error(
            'Requested and offered skills must be different.'
        );
        error.statusCode = 422;
        throw error;
    }

    const requester = await userRepository.findById(requesterId);
    const partner = await userRepository.findById(partnerId);

    if (!requester || !partner) {
        const error = new Error('Requester or partner not found.');
        error.statusCode = 404;
        throw error;
    }

    const requestedSkill =
        await skillRepository.findById(requestedSkillId);

    const offeredSkill =
        await skillRepository.findById(offeredSkillId);

    if (!requestedSkill || !offeredSkill) {
        const error = new Error(
            'Requested or offered skill not found.'
        );
        error.statusCode = 404;
        throw error;
    }

    const requesterRequest =
        await skillRequestRepository.findActiveByUserAndSkill(
            requesterId,
            requestedSkillId
        );

    if (!requesterRequest) {
        const error = new Error(
            'The requester must have an active request for the requested skill.'
        );
        error.statusCode = 422;
        throw error;
    }

    const partnerOffersRequestedSkill =
        await userSkillRepository.findByUserAndSkill(
            partnerId,
            requestedSkillId
        );

    const requesterOffersOfferedSkill =
        await userSkillRepository.findByUserAndSkill(
            requesterId,
            offeredSkillId
        );

    const partnerRequest =
        await skillRequestRepository.findActiveByUserAndSkill(
            partnerId,
            offeredSkillId
        );

    if (
        !partnerOffersRequestedSkill ||
        !requesterOffersOfferedSkill ||
        !partnerRequest
    ) {
        const error = new Error(
            'Both users must offer the appropriate skills and have an active request.'
        );
        error.statusCode = 422;
        throw error;
    }

    const allMatches = await matchRepository.findAll();

    // Checks whether this match already pairs the same people and skills (match → boolean).
    const existingMatch = allMatches.find(match => {
        const sameDirection =
            Number(match.requester_id) === requesterId &&
            Number(match.partner_id) === partnerId &&
            Number(match.requested_skill_id) === requestedSkillId &&
            Number(match.offered_skill_id) === offeredSkillId;

        const oppositeDirection =
            Number(match.requester_id) === partnerId &&
            Number(match.partner_id) === requesterId &&
            Number(match.requested_skill_id) === offeredSkillId &&
            Number(match.offered_skill_id) === requestedSkillId;

        return (
            (sameDirection || oppositeDirection) &&
            ['pending', 'accepted'].includes(match.status)
        );
    });

    if (existingMatch) {
        const error = new Error(
            'A pending or accepted match already exists for these skills.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await matchRepository.create({
        requester_id: requesterId,
        partner_id: partnerId,
        requested_skill_id: requestedSkillId,
        offered_skill_id: offeredSkillId,
        status: 'pending'
    });
};

// Accepts or rejects a pending match and updates related requests on acceptance (matchId ID, partnerId ID, response string) → Promise<Match>.
const respondToMatch = async (matchId, partnerId, response) => {
    const numericMatchId = Number(matchId);
    const actingUserId = Number(partnerId);

    if (!Number.isInteger(numericMatchId) || numericMatchId <= 0) {
        const error = new Error('Invalid match ID.');
        error.statusCode = 400;
        throw error;
    }

    if (!Number.isInteger(actingUserId) || actingUserId <= 0) {
        const error = new Error('Invalid user ID.');
        error.statusCode = 400;
        throw error;
    }

    if (!['accepted', 'rejected'].includes(response)) {
        const error = new Error(
            'Response must be accepted or rejected.'
        );
        error.statusCode = 400;
        throw error;
    }

    // Applies the match response and related request updates in one transaction.
    return await sequelize.transaction(async (transaction) => {
        const match = await matchRepository.findByIdForUpdate(
            numericMatchId,
            transaction
        );

        if (!match) {
            const error = new Error('Match not found.');
            error.statusCode = 404;
            throw error;
        }

        if (Number(match.partner_id) !== actingUserId) {
            const error = new Error(
                'Only the partner can respond to this match.'
            );
            error.statusCode = 403;
            throw error;
        }

        if (match.status !== 'pending') {
            const error = new Error(
                'Only pending matches can be responded to.'
            );
            error.statusCode = 409;
            throw error;
        }

        if (response === 'rejected') {
            await matchRepository.update(
                match,
                { status: 'rejected' },
                { transaction }
            );

            return match;
        }

        const requesterRequest =
            await skillRequestRepository.findActiveByUserAndSkill(
                match.requester_id,
                match.requested_skill_id,
                transaction
            );

        const partnerRequest =
            await skillRequestRepository.findActiveByUserAndSkill(
                match.partner_id,
                match.offered_skill_id,
                transaction
            );

        if (!requesterRequest || !partnerRequest) {
            const error = new Error(
                'The required active skill requests are no longer available.'
            );
            error.statusCode = 409;
            throw error;
        }

        await matchRepository.update(
            match,
            { status: 'accepted' },
            { transaction }
        );

        await skillRequestRepository.update(
            requesterRequest,
            { status: 'matched', matched_match_id: match.match_id },
            { transaction }
        );

        await skillRequestRepository.update(
            partnerRequest,
            { status: 'matched', matched_match_id: match.match_id },
            { transaction }
        );

        return match;
    });
};

module.exports = {
    getMatchesForUser,
    getMatchesForPage,
    getMatchSuggestions,
    getMatchById,
    getMatchDetailsForUser,
    createMatch,
    respondToMatch
};
