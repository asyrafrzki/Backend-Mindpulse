const pool = require("../config/db");

const { predictLabel, analyzeBurnout, } = require("../services/aiService");

const getAllJournals = async (req, res) => {
  try {

    const userId =  req.user.id;

    const result = await pool.query("SELECT * FROM journals WHERE user_id = $1 ORDER BY id DESC", [userId]);

    res.status(200).json({
      status: "success",
      message: "Berhasil mengambil semua data jurnal",
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Gagal mengambil data jurnal",
      error: error.message,
    });
  }
};

const getJournalById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query("SELECT * FROM journals WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "fail",
        message: "Jurnal tidak ditemukan",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Berhasil mengambil detail jurnal",
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Gagal mengambil detail jurnal",
      error: error.message,
    });
  }
};

const createJournal = async (req, res) => {
  try {
    const { content } = req.body;

    const userId = req.user.id;

    if (!content) {
      return res.status(400).json({
        status: "fail",
        message: "Content wajib diisi",
      });
    }

    // Cek daily journal
    const existingJournal =
      await pool.query(
      `SELECT *
      FROM journals
      WHERE user_id = $1
      AND DATE(created_at) = CURRENT_DATE`,
      [userId]
    );

    if (existingJournal.rows.length > 0) {
      return res.status(400).json({
        status: "fail",
        message: "Anda sudah mengirim jurnal hari ini",
      });
    }

    // // Temporary insert untuk dapatkan journal_id
    // const tempInsert =
    //   await pool.query(
    //   `INSERT INTO journals
    //   (user_id, content, translated_text, label)
    //   VALUES ($1, $2, 'dummy text', 'neutral')
    //   RETURNING *`,
    //   [userId, content]
    // );

    // const journal = tempInsert.rows[0];

    // Kirim ke FastAPI untuk prediksi label dan terjemahan
    const aiResult = await predictLabel(userId, content);

    // Insert journal dengan hasil dari AI
    const insertJournal =
      await pool.query(
      `INSERT INTO journals
      (user_id, content, translated_text, label)
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [userId, content, aiResult.translated_text, aiResult.label]
    );

    // Ambil 7 jurnal terakhir untuk analisis burnout
    const latestJournals =
      await pool.query(
      `SELECT *
      FROM journals
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 7`,
      [userId]
    );

    let burnoutResult = null;
    let analysisError = null;

    if (latestJournals.rows.length >= 7) {
      const journalsPayload = latestJournals.rows.map((item) => ({
        translated_text: item.translated_text,
        label: item.label,
      }));

      try {
        burnoutResult = await analyzeBurnout(
          userId,
          journalsPayload
        );

        await pool.query(
          `INSERT INTO burnout_analysis
          (user_id, emotional_state, ai_message)
          VALUES ($1, $2, $3)`,
          [
            userId,
            burnoutResult.state,
            burnoutResult.message,
          ]
        );
      } catch (error) {
        console.error(
          "BURNOUT ANALYSIS FAILED:",
          error.response?.status || error.message
        );

        analysisError = "Analisis burnout belum berhasil.";
        burnoutResult = null;
      }
    }

    return res.status(201).json({
      status: "success",
      message: "Jurnal berhasil dibuat",
      data: insertJournal.rows[0],
      burnout_analysis: burnoutResult,
      analysis_status: analysisError
        ? "pending"
        : "completed",
      analysis_message: analysisError,
    });

  } catch (error) {
    console.log("ERROR CREATE JOURNAL:", error.message);

    res.status(500).json({
      status: "error",
      message: "Gagal menambahkan jurnal",
      error: error.message,
    });
  }
};

const updateJournal = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        status: "fail",
        message: "Title dan content wajib diisi",
      });
    }

    // Analisis ulang journal setelah di-update
    const aiResult = await predictLabel(content);
    const label = aiResult.label;

    const result = await pool.query(
      `UPDATE journals
       SET title = $1,
           content = $2,
           label = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [title, content, label, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "fail",
        message: "Jurnal tidak ditemukan",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Jurnal berhasil diperbarui",
      data: result.rows[0],
    });
  } catch (error) {
    console.log("ERROR UPDATE JOURNAL:", error.message);

    res.status(500).json({
      status: "error",
      message: "Gagal memperbarui jurnal",
      error: error.message,
    });
  }
};

const deleteJournal = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM journals WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "fail",
        message: "Jurnal tidak ditemukan",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Jurnal berhasil dihapus",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Gagal menghapus jurnal",
      error: error.message,
    });
  }
};

module.exports = {
  getAllJournals,
  getJournalById,
  createJournal,
  updateJournal,
  deleteJournal,
};
