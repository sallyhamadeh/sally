// Loads the business rules for requests for skills.
const skillRequestService = require('../services/skillRequestService');

// Retrieves all skill requests and returns them as JSON (req, res, next) → Promise<HTTP response>.
const getAllSkillRequests = async (req, res, next) => {
    try {
        const requests = await skillRequestService.getAllSkillRequests();

        return res.status(200).json(requests);
    } catch (error) {
        return next(error);
    }
};

// Retrieves skill requests belonging to a specific user (req, res, next) → Promise<HTTP response>.
const getSkillRequestsByUserId = async (req, res, next) => {
    try {
        const requests =
            await skillRequestService.getSkillRequestsByUserId(
                req.params.id
            );

        return res.status(200).json(requests);
    } catch (error) {
        return next(error);
    }
};

// Retrieves one skill request by ID and returns it as JSON (req, res, next) → Promise<HTTP response>.
const getSkillRequestById = async (req, res, next) => {
    try {
        const request = await skillRequestService.getSkillRequestById(
            req.params.id
        );

        return res.status(200).json(request);
    } catch (error) {
        return next(error);
    }
};

// Creates a skill request using the request body (req, res, next) → Promise<HTTP response>.
const createSkillRequest = async (req, res, next) => {
    try {
        const request = await skillRequestService.createSkillRequest(
            req.body,
            req.session?.userId
        );

        const { learning_goal, matched_match_id, ...publicRequest } = request.toJSON();
        return res.status(201).json(publicRequest);
    } catch (error) {
        return next(error);
    }
};

// Cancels a request for the signed-in owner and returns it as JSON (req, res, next) → Promise<HTTP response>.
const cancelSkillRequest = async (req, res, next) => {
    try {
        const request = await skillRequestService.cancelSkillRequest(
            req.params.id,
            req.session?.userId
        );

        return res.status(200).json(request);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAllSkillRequests,
    getSkillRequestsByUserId,
    getSkillRequestById,
    createSkillRequest,
    cancelSkillRequest
};
