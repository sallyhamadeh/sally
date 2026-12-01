// Loads the UserSkill model for access to its database table.
const UserSkill = require('../models/UserSkill');

// Retrieves all user-skill records → Promise<UserSkill array>.
const findAll = async () => {
    return await UserSkill.findAll({
        order: [['user_skill_id', 'ASC']]
    });
};

// Retrieves a user-skill record by ID (userSkillId ID) → Promise<UserSkill or null>.
const findById = async (userSkillId) => {
    return await UserSkill.findByPk(userSkillId);
};

// Retrieves the skills associated with a user (userId ID) → Promise<UserSkill array>.
const findByUserId = async (userId) => {
    return await UserSkill.findAll({
        where: { user_id: userId }
    });
};

// Retrieves users associated with a skill (skillId ID) → Promise<UserSkill array>.
const findBySkillId = async (skillId) => {
    return await UserSkill.findAll({
        where: { skill_id: skillId }
    });
};

// Finds a specific user-skill relationship (userId ID, skillId ID) → Promise<UserSkill or null>.
const findByUserAndSkill = async (userId, skillId) => {
    return await UserSkill.findOne({
        where: {
            user_id: userId,
            skill_id: skillId
        }
    });
};

// count By Skill Id (skillId ID) → Promise<number>.
const countBySkillId = async (skillId) => {
    return await UserSkill.count({
        where: { skill_id: skillId }
    });
};

// Creates a user-skill relationship (userSkillData object) → Promise<UserSkill>.
const create = async (userSkillData) => {
    return await UserSkill.create(userSkillData);
};

// Updates a user-skill relationship (userSkill Sequelize model instance, userSkillData object) → Promise<UserSkill>.
const update = async (userSkill, userSkillData) => {
    return await userSkill.update(userSkillData);
};

// Deletes a user-skill relationship by ID (userSkillId ID) → Promise<UserSkill or null>.
const deleteById = async (userSkillId) => {
    const userSkill = await UserSkill.findByPk(userSkillId);

    if (!userSkill) {
        return null;
    }

    await userSkill.destroy();
    return userSkill;
};

module.exports = {
    findAll,
    findById,
    findByUserId,
    findBySkillId,
    findByUserAndSkill,
    countBySkillId,
    create,
    update,
    deleteById
};