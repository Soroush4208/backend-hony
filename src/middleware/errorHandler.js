function notFoundHandler(req, res, next) {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`
  });
}

function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    message: err.message || 'Unexpected server error'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};

