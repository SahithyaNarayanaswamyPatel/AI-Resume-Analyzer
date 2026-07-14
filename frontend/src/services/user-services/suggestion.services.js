import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getSuggestions = async (resumeName, jobId) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/api/similarity/suggestions`,
      { resumeName, jobId },
      {
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("❌ Suggestions API failed:", error?.response?.data || error);
    throw new Error(error?.response?.data?.message || "Failed to fetch suggestions");
  }
};
