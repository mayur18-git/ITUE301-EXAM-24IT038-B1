const requestLogger = (req, res, next) => {
  const start = process.hrtime();
  res.on('finish', () => {
    const [s, ns] = process.hrtime(start);
    const ms = (s * 1000 + ns / 1e6).toFixed(2);
    console.log(`[${req.method}] ${req.path} ${res.statusCode} ${ms}ms`);
  });
  next();
};

module.exports = requestLogger;
