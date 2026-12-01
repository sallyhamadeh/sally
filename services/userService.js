// Loads the database queries for user accounts.
const userRepository = require('../repositories/userRepository');
// Loads the database queries for skill-swap matches.
const matchRepository = require('../repositories/matchRepository');

// Validates a user ID and retrieves the user (userId ID) → Promise<User>.
const findUserById = async (userId) => {
    const numericUserId = Number(userId);

    if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
        const error = new Error('Invalid user ID.');
        error.statusCode = 400;
        throw error;
    }

    const user = await userRepository.findById(numericUserId);

    if (!user) {
        const error = new Error('User not found.');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

// Retrieves all users → Promise<User array>.
const getAllUsers = async () => {
    return await userRepository.findAll();
};

// Retrieves a user by ID (userId ID) → Promise<User>.
const getUserById = async (userId) => {
    return await findUserById(userId);
};

// Retrieves a profile for its owner to edit or delete (userId ID, actorId ID, action string) → Promise<User>.
const getOwnedUser = async (userId, actorId, action = 'edit') => {
    const signedInUserId = Number(actorId);

    if (!Number.isInteger(signedInUserId) || signedInUserId <= 0) {
        const error = new Error(`Log in to ${action} your profile.`);
        error.statusCode = 401;
        throw error;
    }

    const user = await findUserById(userId);

    if (Number(user.user_id) !== signedInUserId) {
        const error = new Error(`You can only ${action} your own profile.`);
        error.statusCode = 403;
        throw error;
    }

    return user;
};

// Validates and normalizes a user's name and email (userData object) → normalized user data.
const validateUserData = (userData) => {
    if (
        !userData ||
        typeof userData.name !== 'string' ||
        typeof userData.email !== 'string'
    ) {
        const error = new Error('Name and email are required.');
        error.statusCode = 400;
        throw error;
    }

    const name = userData.name.trim();
    const email = userData.email.trim().toLowerCase();

    if (!name || !email) {
        const error = new Error('Name and email are required.');
        error.statusCode = 400;
        throw error;
    }

    if (name.length > 100) {
        const error = new Error('Name cannot exceed 100 characters.');
        error.statusCode = 400;
        throw error;
    }

    if (
        email.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        const error = new Error('Please provide a valid email address.');
        error.statusCode = 400;
        throw error;
    }

    return { name, email };
};

// Creates a user after validating the data and checking for duplicate emails (userData object, passwordHash optional string) → Promise<User>.
const createUser = async (userData, passwordHash) => {
    const { name, email } = validateUserData(userData);

    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
        const error = new Error('This email is already registered.');
        error.statusCode = 409;
        throw error;
    }

    const attributes = { name, email };

    if (passwordHash !== undefined) {
        attributes.password_hash = passwordHash;
    }

    return await userRepository.create(attributes);
};

// Updates the signed-in student’s profile (userId ID, userData object, actorId ID) → Promise<User>.
const updateUser = async (userId, userData, actorId) => {
    const user = await getOwnedUser(userId, actorId);
    const { name, email } = validateUserData(userData);

    const existingUser = await userRepository.findByEmail(email);

    if (
        existingUser &&
        Number(existingUser.user_id) !== Number(user.user_id)
    ) {
        const error = new Error('This email is already registered.');
        error.statusCode = 409;
        throw error;
    }

    return await userRepository.update(user, { name, email });
};

// Deletes the signed-in owner’s account if no matches prevent deletion (userId ID, actorId ID) → Promise<User or null>.
const deleteUser = async (userId, actorId) => {
    const user = await getOwnedUser(userId, actorId, 'delete');

    const requestedMatches =
        await matchRepository.findByRequesterId(user.user_id);

    const receivedMatches =
        await matchRepository.findByPartnerId(user.user_id);

    const allMatches = [...requestedMatches, ...receivedMatches];

    const hasAcceptedMatch = allMatches.some(
        // Checks whether the match was accepted (match → boolean).
        match => match.status === 'accepted'
    );

    if (hasAcceptedMatch) {
        const error = new Error(
            'Cannot delete a user involved in an accepted match.'
        );
        error.statusCode = 422;
        throw error;
    }

    if (allMatches.length > 0) {
        const error = new Error(
            'Cannot delete a user who is involved in existing matches.'
        );
        error.statusCode = 409;
        throw error;
    }

    return await userRepository.deleteById(user.user_id);
};

module.exports = {
    getAllUsers,
    getUserById,
    getOwnedUser,
    createUser,
    updateUser,
    deleteUser
};
