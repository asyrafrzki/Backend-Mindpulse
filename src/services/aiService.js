const axios = require("axios");

const AI_BASE_URL = process.env.AI_BASE_URL;

async function predictLabel(userId, content) {
  try {
    const response = await axios.post(`${AI_BASE_URL}/classify`, {
        content: content,
      }
    );

    return response.data;

  } catch (error) {console.error("CLASSIFICATION ERROR:", error.message);

    throw error;
  }
}

async function analyzeBurnout(userId, journals) {
  try {
    const response = await axios.post(`${AI_BASE_URL}/analyze-weekly-journal`, {
        user_id: userId,
        journals: journals,
      }
    );

    return response.data;

  } catch (error) {

    console.error("BURNOUT ANALYSIS ERROR:", error.message);

    throw error;
  }
}

module.exports = {
  predictLabel,
  analyzeBurnout,
};