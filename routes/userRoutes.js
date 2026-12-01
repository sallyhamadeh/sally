// Loads Express so this file can create its routers.
const express = require('express');

// Creates the router for JSON API endpoints.
const apiRouter = express.Router();
// Creates the router for pages rendered with EJS and their form submissions.
const frontendRouter = express.Router();

// Loads the HTTP handlers for user accounts.
const userController = require('../controllers/userController');
// Loads the logout handler used after the owner deletes their account.
const authController = require('../controllers/authController');
// Loads the handler that lists a user’s skill requests.
const skillRequestController = require('../controllers/skillRequestController');
// Loads the handler that finds skill-swap suggestions for a user.
const matchController = require('../controllers/matchController');
// Loads the account operations used by the user pages and forms.
const userService = require('../services/userService');

apiRouter.get('/', userController.getAllUsers);

apiRouter.get('/:id/skills', userController.getUserSkills);

apiRouter.get(
    '/:id/requests',
    skillRequestController.getSkillRequestsByUserId
);

apiRouter.get('/me/suggestions', matchController.getMatchSuggestions);

apiRouter.get('/:id/suggestions', matchController.getMatchSuggestions);

apiRouter.get('/:id/matches', userController.getUserMatches);

apiRouter.get('/:id', userController.getUserById);

apiRouter.post('/', userController.createUser);

apiRouter.put('/:id', userController.updateUser);

apiRouter.delete('/:id', userController.deleteUser);

// Renders the list (req, res, next) → HTML or redirect.
frontendRouter.get('/', async (req, res, next) => {
    try {
        const users = await userService.getAllUsers();

        return res.render('users/index', { users, currentUserId: req.session.userId });
    } catch (error) {
        return next(error);
    }
});

// Renders the new form (req, res) → HTML or redirect.
frontendRouter.get('/new', (req, res) => {
    return res.render('users/new');
});

// Renders the edit form for the signed-in owner (req, res, next) → HTML or error.
frontendRouter.get('/:id/edit', async (req, res, next) => {
    try {
        const user = await userService.getOwnedUser(req.params.id, req.session.userId);

        return res.render('users/edit', { user });
    } catch (error) {
        return next(error);
    }
});

// Renders the detail page (req, res, next) → HTML or redirect.
frontendRouter.get('/:id', async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.params.id);

        const isOwnProfile = Number(user.user_id) === Number(req.session.userId);
        return res.render('users/details', { user, isOwnProfile });
    } catch (error) {
        return next(error);
    }
});

// Processes the submitted form (req, res, next) → HTML or redirect.
frontendRouter.post('/', async (req, res, next) => {
    try {
        await userService.createUser(req.body);

        return res.redirect('/users');
    } catch (error) {
        return next(error);
    }
});

// Saves edits submitted by the profile owner (req, res, next) → HTML or redirect.
frontendRouter.post('/:id/edit', async (req, res, next) => {
    try {
        await userService.updateUser(req.params.id, req.body, req.session.userId);

        return res.redirect('/users');
    } catch (error) {
        return next(error);
    }
});

// Deletes the owner’s account and redirects to login (req, res, next) → HTML or redirect.
frontendRouter.post('/:id/delete', async (req, res, next) => {
    try {
        await userService.deleteUser(req.params.id, req.session.userId);

        return authController.logout(req, res, next);
    } catch (error) {
        return next(error);
    }
});

module.exports = {
    apiRouter,
    frontendRouter
};
