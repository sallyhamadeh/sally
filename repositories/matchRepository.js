// Loads Sequelize’s operators for combining match filters.
const { Op } = require('sequelize');
// Loads the Match model for access to its database table.
const Match = require('../models/Match');

// Retrieves all matches, ordered by ID → Promise<Match array>.
const findAll = async () => {
    return await Match.findAll({
        order: [['match_id', 'ASC']]
    });
};

// Retrieves one match by ID (matchId ID) → Promise<Match or null>.
const findById = async (matchId) => {
    return await Match.findByPk(matchId);
};

// Retrieves and locks a match during a transaction (matchId ID, transaction) → Promise<Match or null>.
const findByIdForUpdate = async (matchId, transaction) => {
    return await Match.findByPk(matchId, {
        transaction,
        lock: transaction.LOCK.UPDATE
    });
};

// Retrieves matches created by a requester (requesterId ID) → Promise<Match array>.
const findByRequesterId = async (requesterId) => {
    return await Match.findAll({
        where: { requester_id: requesterId },
        order: [['match_id', 'ASC']]
    });
};

// Retrieves matches received by a partner (partnerId ID) → Promise<Match array>.
const findByPartnerId = async (partnerId) => {
    return await Match.findAll({
        where: { partner_id: partnerId },
        order: [['match_id', 'ASC']]
    });
};

// Retrieves matches sent or received by the student (userId ID) → Promise<Match array>.
const findForParticipant = async (userId) => {
    return await Match.findAll({
        where: { [Op.or]: [{ requester_id: userId }, { partner_id: userId }] },
        order: [['match_id', 'ASC']]
    });
};

// Loads sent and received matches with the names needed by the Matches page (userId number) → Promise<Match array>.
const findForMatchesPage = async (userId) => {
    return await Match.findAll({
        where: {
            [Op.or]: [
                { requester_id: userId },
                { partner_id: userId }
            ]
        },
        include: [
            { association: 'requester', attributes: ['name'] },
            { association: 'partner', attributes: ['name'] },
            { association: 'requestedSkill', attributes: ['name'] },
            { association: 'offeredSkill', attributes: ['name'] }
        ],
        order: [['match_id', 'DESC']]
    });
};

// Retrieves matches by status (status string) → Promise<Match array>.
const findByStatus = async (status) => {
    return await Match.findAll({
        where: { status },
        order: [['match_id', 'ASC']]
    });
};

// count By Skill Id (skillId ID) → Promise<number>.
const countBySkillId = async (skillId) => {
    return await Match.count({
        where: {
            [Op.or]: [
                { requested_skill_id: skillId },
                { offered_skill_id: skillId }
            ]
        }
    });
};

// Finds a pending match with the specified participants and skills (requesterId ID, partnerId numbers or strings, requestedSkillId ID, offeredSkillId numbers or strings) → Promise<Match or null>.
const findPendingMatch = async (
    requesterId,
    partnerId,
    requestedSkillId,
    offeredSkillId
) => {
    return await Match.findOne({
        where: {
            requester_id: requesterId,
            partner_id: partnerId,
            requested_skill_id: requestedSkillId,
            offered_skill_id: offeredSkillId,
            status: 'pending'
        }
    });
};

// Creates a match (matchData object) → Promise<Match>.
const create = async (matchData) => {
    return await Match.create(matchData);
};

// Updates a match, optionally within a transaction (match Sequelize Match instance, matchData object, options object) → Promise<Match>.
const update = async (match, matchData, options = {}) => {
    return await match.update(matchData, options);
};

// Deletes a match by ID (matchId ID) → Promise<Match or null>.
const deleteById = async (matchId) => {
    const match = await Match.findByPk(matchId);

    if (!match) {
        return null;
    }

    await match.destroy();
    return match;
};

module.exports = {
    findAll,
    findById,
    findByIdForUpdate,
    findByRequesterId,
    findByPartnerId,
    findForParticipant,
    findForMatchesPage,
    findByStatus,
    countBySkillId,
    findPendingMatch,
    create,
    update,
    deleteById
};
