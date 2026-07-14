import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

export const fetchAnalysisByJobAndEmail = async (jobId, email) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/analysis/get-analysis-details`, {
      params: { jobId, email },
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    });

    return response.data; // Contains analysisData
  } catch (error) {
    console.error("❌ Error fetching analysis:", error);
    throw error;
  }
};
