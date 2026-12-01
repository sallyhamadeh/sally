// Loads the Session model for access to its database table.
const Session = require('../models/Session');
// Loads the Sequelize operator for checking either participant on the match.
const { Op } = require('sequelize');

// Lists sessions whose match includes the student (userId ID) → Promise<Session array>.
const findForParticipant = async (userId) => {
    return await Session.findAll({
        include: [{
            association: 'Match',
            attributes: [],
            required: true,
            where: { [Op.or]: [{ requester_id: userId }, { partner_id: userId }] }
        }],
        order: [['session_id', 'ASC']]
    });
};

// Retrieves a session by its ID (sessionId ID) → Promise<Session or null>.
const findById = async (sessionId) => {
    return await Session.findByPk(sessionId);
};

// Retrieves all sessions associated with a specific match, (matchId ID) → Promise<Session array>.
const findByMatchId = async (matchId) => {
    return await Session.findAll({
        where: { match_id: matchId },
        order: [['session_date', 'ASC']]
    });
};

// Retrieves all sessions with a specific status, (status string) → Promise<Session array>.
const findByStatus = async (status) => {
    return await Session.findAll({
        where: { status: status },
        order: [['session_date', 'ASC']]
    });
};

// Creates a new session in the database (sessionData object) → Promise<Session>.
const create = async (sessionData) => {
    return await Session.create(sessionData);
};

// Updates an existing session (session Sequelize model instance, sessionData object) → Promise<Session>.
const update = async (session, sessionData) => {
    return await session.update(sessionData);
};

// Returns null if the session does not exist (sessionId ID) → Promise<Session or null>.
const deleteById = async (sessionId) => {
    const session = await Session.findByPk(sessionId);

    if (!session) {
        return null;
    }

    await session.destroy();
    return session;
};

module.exports = {
    findForParticipant,
    findById,
    findByMatchId,
    findByStatus,
    create,
    update,
    deleteById
};
