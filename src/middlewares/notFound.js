const notFound = (req, res, next) => {
  res.status(404).json({
    status: "fail",
    message: "Endpoint tidak ditemukan",
  });
};

module.exports = notFound;
