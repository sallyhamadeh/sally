
// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the API router for skills nested under a specific user.
const userSkillsRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the HTTP handlers for users’ offered skills.
const userSkillController = require('../controllers/userSkillController');
// Loads user records for the offered-skill pages and forms.
const userService = require('../services/userService');
// Loads the rules for viewing, adding, and removing offered skills.
const userSkillService = require('../services/userSkillService');
// Loads skill records and the choices shown in the offered-skill form.
const skillService = require('../services/skillService');


apiRouter.get('/', userSkillController.getAllUserSkills);

apiRouter.get('/:id', userSkillController.getUserSkillById);

apiRouter.post('/', userSkillController.addSkillToUser);

apiRouter.delete('/:id', userSkillController.deleteUserSkill);

userSkillsRouter.get('/:id/skills', userSkillController.getOfferedSkills);

userSkillsRouter.post('/:id/skills', userSkillController.addOfferedSkill);

userSkillsRouter.delete(
    '/:id/skills/:skillId',
    userSkillController.removeOfferedSkill
);

// Displays all user-skill records with their associated users and skills (req, res, next) → HTML or redirect.
frontendRouter.get('/', async (req, res, next) => {
    try {
        const userSkills = await userSkillService.getAllUserSkills();
        const users = await userService.getAllUsers();
        const skills = await skillService.getAllSkills();

        return res.render('userSkills/index', {
            userSkills,
            users,
            skills,
            currentUserId: req.session.userId
        });
    } catch (error) {
        return next(error);
    }
});

// Displays the form for adding an offered skill (req, res, next) → HTML or redirect.
frontendRouter.get('/new', async (req, res, next) => {
    try {
        const skills = await skillService.getAllSkills();

        return res.render('userSkills/new', { skills });
    } catch (error) {
        return next(error);
    }
});

// Displays a user's details and associated skills (req, res, next) → HTML or redirect.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.params.id);
        const userSkills =
            await userSkillService.getUserSkillsByUserId(req.params.id);
        const skills = await skillService.getAllSkills();

        return res.render('userSkills/details', {
            user,
            userSkills,
            skills,
            isOwnProfile: Number(user.user_id) === Number(req.session.userId)
        });
    } catch (error) {
        return next(error);
    }
});

// Adds a skill to a user from the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/', async (req, res, next) => {
    try {
        await userSkillService.addSkillToUser(req.body, req.session.userId);

        return res.redirect('/user-skills');
    } catch (error) {
        return next(error);
    }
});

// Removes a user-skill record submitted through the frontend (req, res, next) → HTML or redirect.
frontendRouter.post('/:id/delete', async (req, res, next) => {
    try {
        await userSkillService.deleteUserSkill(req.params.id, req.session.userId);

        return res.redirect('/user-skills');
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    userSkillsRouter,
    frontendRouter
};
