// Loads the business rules for user accounts.
const userService = require('../services/userService');
// Loads the business rules for users’ offered skills.
const userSkillService = require('../services/userSkillService');
// Loads the business rules for skill-swap matches.
const matchService = require('../services/matchService');

// Retrieves all users and returns them as JSON (req, res, next) → Promise<HTTP response>.
const getAllUsers = async (req, res, next) => {
    try {
        const users = await userService.getAllUsers();

        return res.status(200).json(users);
    } catch (error) {
        return next(error);
    }
};

// Retrieves one user by ID and returns it as JSON (req, res, next) → Promise<HTTP response>.
const getUserById = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.params.id);

        return res.status(200).json(user);
    } catch (error) {
        return next(error);
    }
};

// Creates a user and returns the new user as JSON (req, res, next) → Promise<HTTP response>.
const createUser = async (req, res, next) => {
    try {
        const user = await userService.createUser(req.body);

        return res.status(201).json(user);
    } catch (error) {
        return next(error);
    }
};

// Updates the signed-in student’s own profile and returns it as JSON (req, res, next) → Promise<HTTP response>.
const updateUser = async (req, res, next) => {
    try {
        const user = await userService.updateUser(req.params.id, req.body, req.session?.userId);

        return res.status(200).json(user);
    } catch (error) {
        return next(error);
    }
};

// Deletes the owner’s account, ends the session, and responds with HTTP 204 (req, res, next).
const deleteUser = async (req, res, next) => {
    try {
        await userService.deleteUser(req.params.id, req.session?.userId);

        // Clears the cookie after the session is destroyed (error, if any).
        req.session.destroy(error => {
            if (error) {
                return next(error);
            }

            res.clearCookie('connect.sid', { path: '/' });
            return res.status(204).send();
        });
    } catch (error) {
        return next(error);
    }
};

// Retrieves a user's skills and returns them as JSON (req, res, next) → Promise<HTTP response>.
const getUserSkills = async (req, res, next) => {
    try {
        const userSkills = await userSkillService.getUserSkillsByUserId(
            req.params.id
        );

        return res.status(200).json(userSkills);
    } catch (error) {
        return next(error);
    }
};

// Returns the requested match list only to its signed-in owner (req, res, next) → Promise<HTTP response>.
const getUserMatches = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        const matches = await matchService.getMatchesForUser(
            req.session?.userId,
            req.params.id
        );

        return res.status(200).json(matches);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getUserSkills,
    getUserMatches
};
