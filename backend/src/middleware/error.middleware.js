const errorMiddleware = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const candidateStatus = Number.isInteger(error.statusCode)
        ? error.statusCode
        : error.status;
    const statusCode = Number.isInteger(candidateStatus)
        && candidateStatus >= 400
        && candidateStatus <= 599
        ? candidateStatus
        : 500;

    if (statusCode >= 500) {
        console.error(error);
    }

    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500 ? 'Internal server error' : error.message
    });
};

export default errorMiddleware;