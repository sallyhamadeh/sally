// Loads the tools for generating salts, hashing passwords, and comparing hashes safely.
const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
// Loads promisify so the password derivation function can be used with await.
const { promisify } = require('node:util');
// Loads the query that retrieves a user’s password hash for login.
const userRepository = require('../repositories/userRepository');
// Loads account creation and validation for signup.
const userService = require('./userService');

const deriveKey = promisify(scrypt);

// Resolves to the user ID for valid credentials, or null (email string, password string) → Promise<user ID or null>.
async function authenticate(email, password) {
    if (typeof email !== 'string' || typeof password !== 'string') {
        return null;
    }

    const user = await userRepository.findCredentialsByEmail(
        email.trim().toLowerCase()
    );

    const hashParts = /^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(
        user?.password_hash || ''
    );

    if (!hashParts) {
        return null;
    }

    const [, salt, storedHash] = hashParts;
    const candidate = await deriveKey(password, salt, 64);
    const expected = Buffer.from(storedHash, 'hex');

    return timingSafeEqual(candidate, expected) ? user.user_id : null;
}

// Validates the form and creates an account with a salted password hash (form object) → Promise<void>.
async function register(form = {}) {
    const { name, email, password, confirm_password } = form;

    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
        const error = new Error('Use a password between 12 and 128 characters.');
        error.statusCode = 400;
        throw error;
    }

    if (password !== confirm_password) {
        const error = new Error('Passwords do not match.');
        error.statusCode = 400;
        throw error;
    }

    const salt = randomBytes(16).toString('hex');
    const key = await deriveKey(password, salt, 64);
    const passwordHash = `scrypt:${salt}:${key.toString('hex')}`;

    try {
        await userService.createUser({ name, email }, passwordHash);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            const duplicate = new Error('This email is already registered.');
            duplicate.statusCode = 409;
            throw duplicate;
        }

        throw error;
    }
}

module.exports = { authenticate, register };