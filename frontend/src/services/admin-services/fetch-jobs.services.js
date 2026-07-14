import axios from "axios";

// Base URL from environment variable
const BASE_URL = process.env.REACT_APP_BASE_URL;

// Get Authorization headers with token
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  console.log(token);
  
  return token ? { Authorization: `${token}` } : {}; // Ensure Bearer token is prefixed
};

// Service function to fetch posted jobs
export const fetchPostedJobs = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/api/admin/job/get-jobs`, {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
        ...getAuthHeaders(), // Include token if present
      },
    });
    console.log(response.data);
    

    // Return response data (assumed to be an array of jobs)
    return response.data;
  } catch (error) {
    console.error("Error fetching posted jobs:", error);
    throw new Error(error.response?.data?.message || "Failed to fetch posted jobs.");
  }
};
