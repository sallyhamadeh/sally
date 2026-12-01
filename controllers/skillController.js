// Loads the business rules for skills.
const skillService = require('../services/skillService');

// Retrieves all skills and returns them as JSON (req, res, next) → Promise<HTTP response>.
const getAllSkills = async (req, res, next) => {
    try {
        const skills = await skillService.getAllSkills();

        return res.status(200).json(skills);
    } catch (error) {
        return next(error);
    }
};

// Retrieves one skill by ID and returns it as JSON (req, res, next) → Promise<HTTP response>.
const getSkillById = async (req, res, next) => {
    try {
        const skill = await skillService.getSkillById(req.params.id);

        return res.status(200).json(skill);
    } catch (error) {
        return next(error);
    }
};

// Creates a skill and returns the created skill as JSON (req, res, next) → Promise<HTTP response>.
const createSkill = async (req, res, next) => {
    try {
        const skill = await skillService.createSkill(req.body, req.session?.userId);

        return res.status(201).json(skill);
    } catch (error) {
        return next(error);
    }
};

// Updates a skill and returns the updated skill as JSON (req, res, next) → Promise<HTTP response>.
const updateSkill = async (req, res, next) => {
    try {
        const skill = await skillService.updateSkill(
            req.params.id,
            req.body,
            req.session?.userId
        );

        return res.status(200).json(skill);
    } catch (error) {
        return next(error);
    }
};

// Deletes a skill and returns an empty response (req, res, next) → Promise<HTTP response>.
const deleteSkill = async (req, res, next) => {
    try {
        await skillService.deleteSkill(req.params.id, req.session?.userId);

        return res.status(204).send();
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllSkills,
    getSkillById,
    createSkill,
    updateSkill,
    deleteSkill
};
