// services/user-services/applyJob.service.js
import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const applyForJob = async ({ jobId, resumeName, resumeId }) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/api/applications/apply`,
      {
        jobId,
        resumeName,
        resumeId,
      },
      {
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (err) {
    console.error("Apply Job Error:", err);
    throw new Error(err.response?.data?.message || "Failed to apply for job.");
  }
};
