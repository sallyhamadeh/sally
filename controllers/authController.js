// Loads the rules for verifying passwords and registering accounts.
const authService = require('../services/authService');

// Renders the login form and optional signup confirmation (req, res) → HTML.
function showLogin(req, res) {
    return res.render('login', {
        email: '',
        error: null,
        registered: req.query.registered === '1'
    });
}

// Verifies credentials and starts a new login session (req, res, next) → Promise.
async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};
        const userId = await authService.authenticate(email, password);

        if (!userId) {
            return res.status(401).render('login', {
                email: typeof email === 'string' ? email : '',
                error: 'Incorrect email or password.',
                registered: false
            });
        }

        // Stores the authenticated user after regenerating the session (error, if any).
        req.session.regenerate((error) => {
            if (error) {
                return next(error);
            }

            req.session.userId = userId;

            // Redirects to Matches after the session is saved (save error, if any).
            req.session.save((saveError) => {
                if (saveError) {
                    return next(saveError);
                }

                return res.redirect(303, '/matches');
            });
        });
    } catch (error) {
        return next(error);
    }
}

// Renders signup or redirects a signed-in student (req, res) → HTML or redirect.
function showSignUp(req, res) {
    if (req.session.userId) {
        return res.redirect('/matches');
    }

    return res.render('signup', { name: '', email: '', error: null });
}

// Registers the student or renders a readable signup error (req, res, next) → Promise<HTTP response>.
async function signUp(req, res, next) {
    if (req.session.userId) {
        return res.redirect(303, '/matches');
    }

    const form = req.body || {};

    try {
        await authService.register(form);
        return res.redirect(303, '/login?registered=1');
    } catch (error) {
        if (error.statusCode === 400 || error.statusCode === 409) {
            return res.status(error.statusCode).render('signup', {
                name: typeof form.name === 'string' ? form.name : '',
                email: typeof form.email === 'string' ? form.email : '',
                error: error.message
            });
        }

        return next(error);
    }
}

// Destroys the login session and clears its cookie (req, res, next) → void.
function logout(req, res, next) {
    // Clears the cookie and redirects after the session is destroyed (error, if any).
    req.session.destroy((error) => {
        if (error) {
            return next(error);
        }

        res.clearCookie('connect.sid', { path: '/' });
        return res.redirect(303, '/login');
    });
}

module.exports = { showLogin, login, showSignUp, signUp, logout };