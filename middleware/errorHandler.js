// Loads Sequelize error classes so database failures can be reported clearly.
const {
    ValidationError,
    UniqueConstraintError,
    ForeignKeyConstraintError,
    DatabaseError
} = require('sequelize');

// Handles errors thrown by API and frontend routes (error Error, req, res, next) → Express response.
const errorHandler = (error, req, res, next) => {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    let status = 500;
    let message = 'An unexpected server error occurred.';

    if (error instanceof UniqueConstraintError) {
        status = 409;
        message = 'A record with this value already exists.';
    }
    else if (error instanceof ForeignKeyConstraintError) {
        status = 409;
        message = 'This operation conflicts with related records.';
    }
    else if (error instanceof ValidationError) {
        status = 400;
        message = 'Invalid data provided.';
    }
    else if (error.statusCode) {
        status = error.statusCode;
        message = error.message;
    }
    else if (error instanceof DatabaseError) {
        status = 500;
        message = 'A database error occurred.';
    }

    const isApiRequest = req.originalUrl.startsWith('/api/');

    if (isApiRequest) {
        return res.status(status).json({
            error: {
                status,
                message
            }
        });
    }

    return res.status(status).render('error', {
        status,
        message
    });
};

module.exports = errorHandler;