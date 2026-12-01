// Loads users to check that the account in the login session still exists.
const userRepository = require('../repositories/userRepository');

// Returns HTTP 401 for an API request or redirects the browser to login (req, res).
function sendLoginRequired(req, res) {
    const requestPath = req.path.toLowerCase();

    if (requestPath === '/api' || requestPath.startsWith('/api/')) {
        return res.status(401).json({
            error: {
                status: 401,
                message: 'Log in to continue.'
            }
        });
    }

    return res.redirect('/login');
}

// Continues only when the session belongs to an existing user (req, res, next) → Promise.
async function requireLogin(req, res, next) {
    const userId = req.session?.userId;

    if (!userId) {
        return sendLoginRequired(req, res);
    }

    if (await userRepository.findById(userId)) {
        return next();
    }

    // Clears a session whose account no longer exists (error, if any).
    req.session.destroy(error => {
        if (error) {
            return next(error);
        }

        res.clearCookie('connect.sid', { path: '/' });
        return sendLoginRequired(req, res);
    });
}

module.exports = requireLogin;
