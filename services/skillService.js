// Loads the database queries for skills.
const skillRepository = require('../repositories/skillRepository');
// Loads the database queries for users’ offered skills.
const userSkillRepository = require('../repositories/userSkillRepository');
// Loads the database queries for requests for skills.
const skillRequestRepository = require('../repositories/skillRequestRepository');
// Loads the database queries for skill-swap matches.
const matchRepository = require('../repositories/matchRepository');

// Validates a skill ID and retrieves the skill (skillId ID) → Promise<Skill>.
const findSkillById = async (skillId) => {
    const numericSkillId = Number(skillId);

    if (!Number.isInteger(numericSkillId) || numericSkillId <= 0) {
        const error = new Error('Invalid skill ID.');
        error.statusCode = 400;
        throw error;
    }

    const skill = await skillRepository.findById(numericSkillId);

    if (!skill) {
        const error = new Error('Skill not found.');
        error.statusCode = 404;
        throw error;
    }

    return skill;
};

// Retrieves all skills → Promise<Skill array>.
const getAllSkills = async () => {
    return await skillRepository.findAll();
};

// Retrieves one skill by ID (skillId ID) → Promise<Skill>.
const getSkillById = async (skillId) => {
    return await findSkillById(skillId);
};

// Returns the signed-in student ID or throws HTTP 401 (actorId ID) → number.
const requireSkillCreatorId = (actorId) => {
    const userId = Number(actorId);

    if (!Number.isInteger(userId) || userId <= 0) {
        const error = new Error('Log in to manage skills.');
        error.statusCode = 401;
        throw error;
    }

    return userId;
};

// Retrieves a skill for editing or deleting by its creator (skillId ID, actorId ID) → Promise<Skill>.
const getOwnedSkill = async (skillId, actorId) => {
    const creatorId = requireSkillCreatorId(actorId);
    const skill = await findSkillById(skillId);

    if (Number(skill.creator_id) !== creatorId) {
        const error = new Error('You can only edit or delete skills you added.');
        error.statusCode = 403;
        throw error;
    }

    return skill;
};

// Validates the skill name and description (skillData object) → normalized skill data.
const validateSkillData = (skillData) => {
    if (
        !skillData ||
        typeof skillData.name !== 'string'
    ) {
        const error = new Error('Skill name is required.');
        error.statusCode = 400;
        throw error;
    }

    const name = skillData.name.trim();

    if (name.length < 2 || name.length > 80) {
        const error = new Error(
            'Skill name must be between 2 and 80 characters.'
        );
        error.statusCode = 400;
        throw error;
    }

    let description = null;

    if (
        skillData.description !== undefined &&
        skillData.description !== null
    ) {
        if (typeof skillData.description !== 'string') {
            const error = new Error(
                'Skill description must be text.'
            );
            error.statusCode = 400;
            throw error;
        }

        description = skillData.description.trim() || null;
    }

    return { name, description };
};

// Creates a skill and records the signed-in creator (skillData object, actorId ID) → Promise<Skill>.
const createSkill = async (skillData, actorId) => {
    const creatorId = requireSkillCreatorId(actorId);
    const { name, description } = validateSkillData(skillData);
    const skills = await skillRepository.findAll();

    const existingSkill = skills.find(
        // Compares skill names without case sensitivity (skill → boolean).
        skill => skill.name.toLowerCase() === name.toLowerCase()
    );

    if (existingSkill) {
        const error = new Error(
            'A skill with this name already exists.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await skillRepository.create({ name, description, creator_id: creatorId });
};

// Updates a skill for its creator and checks duplicate names (skillId ID, skillData object, actorId ID) → Promise<Skill>.
const updateSkill = async (skillId, skillData, actorId) => {
    const skill = await getOwnedSkill(skillId, actorId);
    const { name, description } = validateSkillData(skillData);
    const skills = await skillRepository.findAll();

    const existingSkill = skills.find(
        // Checks whether another skill already uses this name (skill → boolean).
        item =>
            item.name.toLowerCase() === name.toLowerCase() &&
            Number(item.skill_id) !== Number(skill.skill_id)
    );

    if (existingSkill) {
        const error = new Error(
            'A skill with this name already exists.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await skillRepository.update(skill, {
        name,
        description
    });
};

// Deletes an unused skill for its creator (skillId ID, actorId ID) → Promise<Skill or null>.
const deleteSkill = async (skillId, actorId) => {
    const skill = await getOwnedSkill(skillId, actorId);

    const userSkillCount =
        await userSkillRepository.countBySkillId(skill.skill_id);

    const skillRequestCount =
        await skillRequestRepository.countBySkillId(skill.skill_id);

    const matchCount =
        await matchRepository.countBySkillId(skill.skill_id);

    if (
        userSkillCount > 0 ||
        skillRequestCount > 0 ||
        matchCount > 0
    ) {
        const error = new Error(
            'Cannot delete a skill that is being used.'
        );
        error.statusCode = 422;
        throw error;
    }

    return await skillRepository.deleteById(skill.skill_id);
};

module.exports = {
    getAllSkills,
    getSkillById,
    getOwnedSkill,
    createSkill,
    updateSkill,
    deleteSkill
};
