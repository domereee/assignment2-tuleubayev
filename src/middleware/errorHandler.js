function isClientError(err) {
  return err.status >= 400 && err.status < 500;
}

// Express recognises an error handler by its four arguments.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Error type set by express.json() when JSON.parse fails.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { status: 400, message: 'Invalid JSON in request body' } });
  }

  if (isClientError(err)) {
    const { status, message, details } = err;
    return res.status(status).json({ error: { status, message, details } });
  }

  console.error(`Request ${req.id} failed:`, err);
  return res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = errorHandler;
