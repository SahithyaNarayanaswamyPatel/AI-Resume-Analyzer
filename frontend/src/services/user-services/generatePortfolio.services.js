import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const generatePortfolio = async (resumeName) => {
  try {
    if (!resumeName) {
      throw new Error('Missing required parameter: resumeName');
    }

    const response = await axios.post(
      `${BASE_URL}/api/portfolio/generate_code`,
      { resumeName },
      {
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
          "ngrok-skip-browser-warning": "true"
        },
      }
    );


      // Store the generated portfolio code in localStorage
      localStorage.setItem("portfolioCode", response);
      localStorage.setItem("resumeName", resumeName); // Store resumeName for future use
      return response.data
    
  } catch (error) {
    console.error('Error generating portfolio:', error.message);
    throw new Error(error.response?.data?.message || "Failed to generate portfolio.");
  }
};
