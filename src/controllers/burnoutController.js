const pool = require("../config/db");

const getLatestBurnoutAnalysis = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT *
       FROM burnout_analysis
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId],
    );

    res.status(200).json({
      status: "success",
      message: "Berhasil mengambil burnout analysis terbaru",
      data: result.rows[0] || null,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Gagal mengambil burnout analysis",
      error: error.message,
    });
  }
};

module.exports = {
  getLatestBurnoutAnalysis,
};
