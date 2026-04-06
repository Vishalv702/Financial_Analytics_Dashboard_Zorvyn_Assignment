const handleNotFound = (req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
};

const handleErrors = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Error] ${status} - ${message}`);
  }

  res.status(status).json({ error: message });
};

module.exports = { handleNotFound, handleErrors };
