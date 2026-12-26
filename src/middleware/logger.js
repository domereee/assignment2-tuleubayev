function logger(req, res, next) {
  const startedAt = performance.now();

  // The final status code is known only after the response has been sent.
  res.on('finish', () => {
    const timestamp = new Date().toISOString();
    const shortId = req.id.slice(0, 8);
    const duration = Math.round(performance.now() - startedAt);
    console.log(`[${timestamp}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });

  next();
}

module.exports = logger;
