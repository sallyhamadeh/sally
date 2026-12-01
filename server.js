// Loads the settings from the local .env file.
require('dotenv').config();

// Loads Express to create the web application.
const express = require('express');
// Loads the middleware that manages login sessions and session cookies.
const session = require('express-session');
// Loads the Node.js utilities for building file paths.
const path = require('path');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('./config/db');
// Loads the public login and signup routes and the logout action.
const authRoutes = require('./routes/authRoutes');
// Loads the middleware that requires a signed-in user for protected routes.
const requireLogin = require('./middleware/requireLogin');

// Loads the models and registers their database relationships.
require('./models/associations');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Loads middleware that lets HTML forms specify methods such as PUT or DELETE.
app.use(require('method-override')('_method'));

app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 60 * 1000
    }
}));

// Makes the login state available to EJS (req, res, next).
app.use((req, res, next) => {
    res.locals.isLoggedIn = Boolean(req.session.userId);
    next();
});

app.use(authRoutes);

// Returns the health status as JSON (req, res).
app.get('/health', (req, res) => {
    return res.status(200).json({
        message: 'Skill Swap Platform server is running'
    });
});

app.use(requireLogin);

// Renders the signed-in Home page (req, res).
app.get('/', (req, res) => {
    res.render('home');
});

// Loads the API and page routes for user accounts.
const {
    apiRouter: userApiRoutes,
    frontendRouter: userFrontendRoutes
} = require('./routes/userRoutes');

app.use('/api/users', userApiRoutes);
app.use('/users', userFrontendRoutes);

// Loads the API and page routes for skills.
const {
    apiRouter: skillApiRoutes,
    frontendRouter: skillFrontendRoutes
} = require('./routes/skillRoutes');

app.use('/api/skills', skillApiRoutes);
app.use('/skills', skillFrontendRoutes);

// Loads the API and page routes for users’ offered skills.
const {
    apiRouter: userSkillApiRoutes,
    userSkillsRouter: userSkillsApiRoutes,
    frontendRouter: userSkillFrontendRoutes
} = require('./routes/userSkillRoutes');

app.use('/api/user-skills', userSkillApiRoutes);

app.use('/api/users', userSkillsApiRoutes);
app.use('/user-skills', userSkillFrontendRoutes);

// Loads the API and page routes for requests for skills.
const {
    apiRouter: skillRequestApiRoutes,
    frontendRouter: skillRequestFrontendRoutes
} = require('./routes/skillRequestRoutes');

app.use('/api/skill-requests', skillRequestApiRoutes);
app.use('/api/requests', skillRequestApiRoutes);
app.use('/skill-requests', skillRequestFrontendRoutes);

// Loads the API and page routes for skill-swap matches.
const {
    apiRouter: matchApiRoutes,
    frontendRouter: matchFrontendRoutes
} = require('./routes/matchRoutes');

app.use('/api/matches', matchApiRoutes);
app.use('/matches', matchFrontendRoutes);

// Loads the API and page routes for skill-swap sessions.
const {
    apiRouter: sessionApiRoutes,
    frontendRouter: sessionFrontendRoutes
} = require('./routes/sessionRoutes');

app.use('/api/sessions', sessionApiRoutes);
app.use('/sessions', sessionFrontendRoutes);

// Loads the API and page routes for session reviews.
const {
    apiRouter: reviewApiRoutes,
    frontendRouter: reviewFrontendRoutes
} = require('./routes/reviewRoutes');

app.use('/api/reviews', reviewApiRoutes);
app.use('/reviews', reviewFrontendRoutes);

// Renders the 404 page when no route matches (req, res).
app.use((req, res) => {
    res.status(404).render('error', {
        status: 404,
        message: 'Page Not Found.'
    });
});

// Loads the middleware that turns application errors into HTTP responses.
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// Verifies the database connection before starting the server → Promise.
async function startServer() {
    try {
        await sequelize.authenticate();

        console.log('Database connection successful!');

        // Reports that the server is listening.
        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exitCode = 1;
    }
}

startServer();