import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: token } : {}; // Token should already have 'Bearer'
};

export const postJob = async (jobData) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/admin/job/add-job`, jobData, {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
        ...getAuthHeaders(),
      },
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to post job. Please try again."
    );
  }
};
