// Loads the file reader used to read the encoded password from standard input.
const { readFileSync } = require('node:fs');
// Loads the tools for generating a salt and hashing the initial password.
const { randomBytes, scrypt } = require('node:crypto');
// Loads promisify so the password derivation function can be used with await.
const { promisify } = require('node:util');

// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');
// Loads the User model for access to its database table.
const User = require('../models/User');

const deriveKey = promisify(scrypt);

// Sets the initial password hash for an existing account → Promise<void>.
async function setUserPassword() {
    const email = process.argv[2]?.trim().toLowerCase();

    if (!email) {
        throw new Error('Provide the email of an existing user.');
    }

    const encodedPassword = readFileSync(0, 'utf8').trim();
    const password = Buffer.from(encodedPassword, 'base64').toString('utf8');

    if (password.length < 12) {
        throw new Error('Use a password with at least 12 characters.');
    }

    const salt = randomBytes(16).toString('hex');
    const key = await deriveKey(password, salt, 64);
    const passwordHash = `scrypt:${salt}:${key.toString('hex')}`;

    const [updatedCount] = await User.update(
        { password_hash: passwordHash },
        { where: { email, password_hash: null } }
    );

    if (updatedCount === 0) {
        throw new Error('User email was not found or already has a password.');
    }

    console.log(`Password set for ${email}.`);
}

setUserPassword()
    // Reports a password setup failure and sets a failing exit code (error).
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    // Closes the PostgreSQL connection after the command finishes.
    .finally(() => sequelize.close());