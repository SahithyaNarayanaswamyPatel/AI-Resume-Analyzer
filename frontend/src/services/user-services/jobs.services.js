import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

// Helper to get Authorization headers (token already includes Bearer prefix)
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `${token}`,
    Accept: "application/json",
    "ngrok-skip-browser-warning": "true",  // ✅ Add this header
  };
};


/**
 * 
 * Fetch all job listings.
 * Ensures the returned jobs are always in array format.
 */
export const fetchAllJobs = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/api/admin/job/all-jobs`, {
      headers: {
        ...getAuthHeaders(),
        "ngrok-skip-browser-warning": "true",
      },
    });

    console.log(response.data);
    return {
      ...response.data,
    };
  } catch (error) {
    console.error("Fetch Jobs Error:", error);
    throw new Error(
      error.response?.data?.message || "Failed to fetch job listings."
    );
  }
};



/**
 * Fetch job details using jobId (slug).
 * @param {string} jobId - Unique job identifier (slug)
 */
export const fetchJobDetails = async (jobId) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/admin/job/get-job/${jobId}`, {
      headers: getAuthHeaders(),
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch job details."
    );
  }
};
