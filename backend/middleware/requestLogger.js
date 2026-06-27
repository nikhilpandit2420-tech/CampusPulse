// backend/middleware/requestLogger.js
// Simple request logger — logs every incoming request with method, URL, and timestamp.
// Useful during development. In production, swap this with a library like 'morgan' or 'winston'.

const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next(); // Pass control to the next middleware or route handler
};

module.exports = requestLogger;
