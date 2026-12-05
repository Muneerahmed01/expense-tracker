// ============================================================
//  middleware/errorHandler.js
//  Middleware: Global Error Handler
// ============================================================

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error: ' + err.message
  });
};

module.exports = errorHandler;
