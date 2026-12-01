// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the HTTP handlers for skills.
const skillController = require('../controllers/skillController');
// Loads the business rules for skills.
const skillService = require('../services/skillService');

apiRouter.get('/', skillController.getAllSkills);

apiRouter.get('/:id', skillController.getSkillById);

apiRouter.post('/', skillController.createSkill);

apiRouter.put('/:id', skillController.updateSkill);

apiRouter.delete('/:id', skillController.deleteSkill);

// Displays the list of skills (req, res, next) → HTML or redirect.
frontendRouter.get('/', async (req, res, next) => {
    try {
        const skills = await skillService.getAllSkills();

        return res.render('skills/index', { skills, currentUserId: req.session.userId });
    } catch (error) {
        return next(error);
    }
});

// Displays the form for creating a skill (req, res) → HTML or redirect.
frontendRouter.get('/new', (req, res) => {
    return res.render('skills/new');
});

// Displays the edit form for the skill’s creator (req, res, next) → HTML or error.
frontendRouter.get('/:id/edit', async (req, res, next) => {
    try {
        const skill = await skillService.getOwnedSkill(req.params.id, req.session.userId);

        return res.render('skills/edit', { skill });
    } catch (error) {
        return next(error);
    }
});

// Displays the details of one skill (req, res, next) → HTML or redirect.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        const skill = await skillService.getSkillById(req.params.id);

        const isCreator = Number(skill.creator_id) === Number(req.session.userId);
        return res.render('skills/details', { skill, isCreator });
    } catch (error) {
        return next(error);
    }
});

// Creates a skill from the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/', async (req, res, next) => {
    try {
        await skillService.createSkill(req.body, req.session.userId);

        return res.redirect('/skills');
    } catch (error) {
        return next(error);
    }
});

// Updates a skill from the submitted edit form (req, res, next) → HTML or redirect.
frontendRouter.post('/:id/edit', async (req, res, next) => {
    try {
        await skillService.updateSkill(req.params.id, req.body, req.session.userId);

        return res.redirect('/skills');
    } catch (error) {
        return next(error);
    }
});

// Deletes a skill from the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/:id/delete', async (req, res, next) => {
    try {
        await skillService.deleteSkill(req.params.id, req.session.userId);

        return res.redirect('/skills');
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    frontendRouter
};
