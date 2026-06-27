// backend/middleware/errorHandler.js
// Global error handler — must be last middleware in server.js.
// Any route that calls next(error) lands here.

const errorHandler = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message);
  if (process.env.NODE_ENV === "development") console.error(err.stack);

  // PostgreSQL unique violation (e.g. duplicate email)
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "A record with that value already exists.",
      detail: err.detail,
    });
  }

  // PostgreSQL foreign key violation
  if (err.code === "23503") {
    return res.status(400).json({
      success: false,
      message: "Referenced record does not exist.",
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
