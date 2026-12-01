// Loads the Skill model for access to its database table.
const Skill = require('../models/Skill');

// Retrieves all skills, ordered by skill ID → Promise<Skill array>.
const findAll = async () => {
    return await Skill.findAll({
        order: [['skill_id', 'ASC']]
    });
};

// Retrieves a skill by its ID (skillId ID) → Promise<Skill or null>.
const findById = async (skillId) => {
    return await Skill.findByPk(skillId);
};

// Retrieves a skill by its name (name string) → Promise<Skill or null>.
const findByName = async (name) => {
    return await Skill.findOne({
        where: { name }
    });
};

// Creates a new skill in the database (skillData object) → Promise<Skill>.
const create = async (skillData) => {
    return await Skill.create(skillData);
};

// Updates an existing skill's information (skill Sequelize model instance, skillData object) → Promise<Skill>.
const update = async (skill, skillData) => {
    return await skill.update(skillData);
};

// Returns null if the skill does not exist (skillId ID) → Promise<Skill or null>.
const deleteById = async (skillId) => {
    const skill = await Skill.findByPk(skillId);

    if (!skill) {
        return null;
    }

    await skill.destroy();
    return skill;
};

module.exports = {
    findAll,
    findById,
    findByName,
    create,
    update,
    deleteById
};