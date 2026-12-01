// Loads the business rules for users’ offered skills.
const userSkillService = require('../services/userSkillService');

// Retrieves all user-skill records and returns them as JSON (req, res, next) → Promise<HTTP response>.
const getAllUserSkills = async (req, res, next) => {
    try {
        const userSkills = await userSkillService.getAllUserSkills();

        return res.status(200).json(userSkills);
    } catch (error) {
        return next(error);
    }
};

// Retrieves one user-skill record by ID and returns it as JSON (req, res, next) → Promise<HTTP response>.
const getUserSkillById = async (req, res, next) => {
    try {
        const userSkill = await userSkillService.getUserSkillById(
            req.params.id
        );

        return res.status(200).json(userSkill);
    } catch (error) {
        return next(error);
    }
};

// Adds an offered skill for the signed-in student (req, res, next) → Promise<HTTP response>.
const addSkillToUser = async (req, res, next) => {
    try {
        const userSkill = await userSkillService.addSkillToUser(
            req.body,
            req.session?.userId
        );

        return res.status(201).json(userSkill);
    } catch (error) {
        return next(error);
    }
};

// Removes a user-skill record and returns an empty response (req, res, next) → Promise<HTTP response>.
const deleteUserSkill = async (req, res, next) => {
    try {
        await userSkillService.deleteUserSkill(req.params.id, req.session?.userId);

        return res.status(204).send();
    } catch (error) {
        return next(error);
    }
};

// Retrieves the skills offered by a specific user (req, res, next) → Promise<HTTP response>.
const getOfferedSkills = async (req, res, next) => {
    try {
        const userSkills = await userSkillService.getOfferedSkills(
            req.params.id
        );

        return res.status(200).json(userSkills);
    } catch (error) {
        return next(error);
    }
};

// Adds an offered skill to a specific user (req, res, next) → Promise<HTTP response>.
const addOfferedSkill = async (req, res, next) => {
    try {
        const userSkill = await userSkillService.addOfferedSkill(
            req.params.id,
            req.body?.skill_id,
            req.body?.level,
            req.session?.userId
        );

        return res.status(201).json(userSkill);
    } catch (error) {
        return next(error);
    }
};

// Removes an offered skill from a specific user (req, res, next) → Promise<HTTP response>.
const removeOfferedSkill = async (req, res, next) => {
    try {
        await userSkillService.removeOfferedSkill(
            req.params.id,
            req.params.skillId,
            req.session?.userId
        );

        return res.status(204).send();
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllUserSkills,
    getUserSkillById,
    addSkillToUser,
    deleteUserSkill,
    getOfferedSkills,
    addOfferedSkill,
    removeOfferedSkill
};
