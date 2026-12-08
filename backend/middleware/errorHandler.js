const errorHandler = (err, req, res, next) => {
  // Mongoose ValidationError -> 400
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  // Duplicate key -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already registered`,
    });
  }

  // Invalid ObjectId -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid value for ${err.path}` });
  }

  // Everything else -> 500, no stack trace
  const status = err.statusCode || err.status || 500;
  res.status(status).json({ success: false, message: err.message || 'Internal server error' });
};

module.exports = errorHandler;
