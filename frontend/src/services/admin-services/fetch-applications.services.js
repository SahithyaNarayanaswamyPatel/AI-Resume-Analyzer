// services/admin-services/fetch-applications.services.js
import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

export const fetchApplicationsByJobId = async (jobId) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/applications/getApplicationsByJobId/${jobId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    });

    return response.data; // Contains applications[], jobId, jobTitle, etc.
  } catch (error) {
    console.error("Error fetching applications:", error);
    throw error;
  }
};
