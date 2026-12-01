// Loads the business rules for skill-swap matches.
const matchService = require('../services/matchService');
// Loads the Crossref book search used for accepted matches.
const learningResourceService = require('../services/learningResourceService');

// Lists matches for the signed-in participant (req, res, next) → Promise<HTTP response>.
const getMyMatches = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        const matches = await matchService.getMatchesForUser(req.session?.userId);

        return res.status(200).json(matches);
    } catch (error) {
        return next(error);
    }
};

// get Match Suggestions (req, res, next) → Promise<suggestion array>.
const getMatchSuggestions = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');

        const userId = req.session?.userId;

        if (!userId) {
            return res.status(401).json({
                error: {
                    status: 401,
                    message: 'Log in to find matches.'
                }
            });
        }

        if (req.params.id !== undefined && Number(req.params.id) !== userId) {
            return res.status(403).json({
                error: {
                    status: 403,
                    message: 'You can only view your own match suggestions.'
                }
            });
        }

        const suggestions = await matchService.getMatchSuggestions(userId);

        return res.status(200).json(suggestions);
    } catch (error) {
        return next(error);
    }
};

// Returns a match only to a participant (req, res, next) → Promise<HTTP response>.
const getMatchById = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        const match = await matchService.getMatchById(req.params.id, req.session?.userId);

        return res.status(200).json(match);
    } catch (error) {
        return next(error);
    }
};

// Returns Crossref books for the learning or teaching skill in an accepted match (req, res, next).
const getMatchResources = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');

        const { preparation } = await matchService.getMatchDetailsForUser(
            req.params.id,
            req.session?.userId
        );

        if (!preparation) {
            return res.status(409).json({
                error: {
                    status: 409,
                    message: 'The match must be accepted before looking up books.'
                }
            });
        }

        const { role = 'learn' } = req.query;

        if (role !== 'learn' && role !== 'teach') {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: 'Choose books for the skill you learn or teach.'
                }
            });
        }

        const skillName = role === 'teach'
            ? preparation.teachingSkillName
            : preparation.learningSkillName;
        const books = await learningResourceService.findBooksForSkill(skillName);

        return res.status(200).json(books);
    } catch (error) {
        return next(error);
    }
};

// create Match (req, res, next) → Promise<HTTP response>.
const createMatch = async (req, res, next) => {
    try {
        const userId = req.session?.userId;

        if (!userId) {
            return res.status(401).json({
                error: {
                    status: 401,
                    message: 'Log in to send a match.'
                }
            });
        }

        const { partner_id, requested_skill_id, offered_skill_id } = req.body || {};

        const match = await matchService.createMatch({
            requester_id: userId,
            partner_id,
            requested_skill_id,
            offered_skill_id
        });

        return res.status(201).json(match);
    } catch (error) {
        return next(error);
    }
};

// Accepts or rejects a pending match for the signed-in recipient (req, res, next) → Promise<HTTP response>.
const respondToMatch = async (req, res, next) => {
    try {
        const userId = req.session?.userId;

        if (!userId) {
            return res.status(401).json({
                error: {
                    status: 401,
                    message: 'Log in to respond to a match.'
                }
            });
        }

        const match = await matchService.respondToMatch(
            req.params.id,
            userId,
            req.body?.response
        );

        return res.status(200).json(match);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getMyMatches,
    getMatchById,
    getMatchSuggestions,
    getMatchResources,
    createMatch,
    respondToMatch
};
