import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchGeneratedQuestions = async (jobId, resumeId, resumeName) => {
  try {
    // Ensure jobId, resumeId, and resumeName are passed correctly
    if (!jobId || !resumeId || !resumeName) {
      throw new Error('Missing required parameters: jobId, resumeId, or resumeName');
    }

    console.log("Fetching questions with parameters:", { jobId, resumeId, resumeName });

    const response = await axios.post(
      `${BASE_URL}/api/questionnaires/generate_questionnaires`,
      {
        jobId,           // Pass the jobId
        resume_id: resumeId,   // Pass the resumeId
        resumeName,      // Pass the resumeName
      },
      {
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),  // Include the token for authentication
        },
      }
    );

    // Log the response data for debugging purposes
    console.log("Received questions:", response.data);

    return response.data;  // Returns the response with the questions
  } catch (error) {
    // Log the error message
    console.error('Error fetching questions:', error.message);
    throw new Error(error.response?.data?.message || "Failed to fetch questionnaire.");
  }
};
