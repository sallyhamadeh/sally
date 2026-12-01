// Loads the User model for access to its database table.
const User = require('../models/User');

// Retrieves all users, ordered by user ID → Promise<User array>.
const findAll = async () => {
    return await User.findAll({
        order: [['user_id', 'ASC']]
    });
};

// Retrieves a user by their ID (userId ID) → Promise<User or null>.
const findById = async (userId) => {
    return await User.findByPk(userId);
};

// Retrieves a user by their email address (email string) → Promise<User or null>.
const findByEmail = async (email) => {
    return await User.findOne({
        where: { email }
    });
};

// Retrieves the fields needed to verify login credentials (email string) → Promise<credentials or null>.
const findCredentialsByEmail = async (email) => {
    return await User.unscoped().findOne({
        where: { email },
        attributes: ['user_id', 'password_hash']
    });
};

// Creates a new user in the database (userData object) → Promise<User>.
const create = async (userData) => {
    return await User.create(userData);
};

// Updates an existing user's information (user Sequelize model instance, userData object) → Promise<User>.
const update = async (user, userData) => {
    return await user.update(userData);
};

// Returns null if the user does not exist (userId ID) → Promise<User or null>.
const deleteById = async (userId) => {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }

    await user.destroy();
    return user;
};

module.exports = {
    findAll,
    findById,
    findByEmail,
    findCredentialsByEmail,
    create,
    update,
    deleteById
};