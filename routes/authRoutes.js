// Loads Express so this file can create its routers.
const express = require('express');
// Loads the HTTP handlers for login, signup, and logout.
const authController = require('../controllers/authController');

// Creates the router for login, signup, and logout.
const router = express.Router();

router.get('/login', authController.showLogin);
router.post('/login', authController.login);

router.get('/signup', authController.showSignUp);
router.post('/signup', authController.signUp);

router.post('/logout', authController.logout);

module.exports = router;