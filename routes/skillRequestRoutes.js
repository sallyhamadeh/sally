// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the handlers for skill-request API endpoints.
const skillRequestController = require('../controllers/skillRequestController');
// Loads the rules for listing, finding, and creating skill requests.
const skillRequestService = require('../services/skillRequestService');
// Loads the skills students can select on a new request.
const skillService = require('../services/skillService');

apiRouter.get('/', skillRequestController.getAllSkillRequests);

apiRouter.get('/:id', skillRequestController.getSkillRequestById);

apiRouter.post('/', skillRequestController.createSkillRequest);

apiRouter.delete('/:id', skillRequestController.cancelSkillRequest);

apiRouter.put('/:id/cancel', skillRequestController.cancelSkillRequest);

// Displays all skill requests (req, res, next) → HTML or redirect.
frontendRouter.get('/', async (req, res, next) => {
    try {
        const skillRequests =
            await skillRequestService.getAllSkillRequests();

        return res.render('skillRequests/index', { skillRequests });
    } catch (error) {
        return next(error);
    }
});

// Displays the form for creating a skill request (req, res, next) → HTML or redirect.
frontendRouter.get('/new', async (req, res, next) => {
    try {
        const skills = await skillService.getAllSkills();

        return res.render('skillRequests/new', { skills });
    } catch (error) {
        return next(error);
    }
});

// Creates a skill request from the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/', async (req, res, next) => {
    try {
        await skillRequestService.createSkillRequest(req.body, req.session.userId);

        return res.redirect('/skill-requests');
    } catch (error) {
        return next(error);
    }
});

// Displays one skill request (req, res, next) → HTML or redirect.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        const skillRequest =
            await skillRequestService.getSkillRequestById(req.params.id);

        const canCancel = skillRequest.status === 'active' &&
            Number(skillRequest.user_id) === Number(req.session.userId);

        return res.render('skillRequests/details', { skillRequest, canCancel });
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    frontendRouter
};
