const errorHandler = (err, req, res, next) => {
  console.error(err);

  res.status(err.statusCode || 500).json({
    status: "error",
    message: err.message || "Terjadi kesalahan pada server",
  });
};

module.exports = errorHandler;
