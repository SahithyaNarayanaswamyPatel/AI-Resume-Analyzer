import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

// Utility function to get the Authorization header
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: token } : {};
};

/**
 * Uploads the resume file to the server
 * @param {FormData} formData - Includes resume and resumeName
 */
export const uploadResume = async (formData) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/resume/user/upload-resume`, formData, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data; // Returns the response data which includes resumeId, message, etc.
  } catch (err) {
    if (err.response) {
      // Handle error from server response
      throw new Error(err.response?.data?.message || "Resume upload failed");
    } else {
      // Handle network errors or unexpected errors
      throw new Error("An unexpected error occurred while uploading the resume");
    }
  }
};

/**
 * Gets similarity score and ATS score between uploaded resume and job
 * @param {Object} params - Includes resumeId, resumeName, email, jobId
 */
export const getSimilarityAndAtsScore = async ({ resumeId, resumeName, email, jobId }) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/api/similarity/resume`,
      { resumeId, resumeName, email, jobId },
      {
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
      }
    );

    // Map the atsScore to final_ats_score and similarityScore to similarityScore properly
    const atsScore = response.data.atsScore.final_ats_score;  // Extract final_ats_score
    const similarityScore = response.data.similarityScore;    // Directly extract similarityScore

    return {
      similarityScore: similarityScore,  // similarityScore from the response
      atsScore: atsScore,                // final_ats_score from the atsScore object in the response
      message: response.data.message,    // message from the response
    };
  } catch (err) {
    throw new Error(err.response?.data?.message || "Similarity and ATS score fetch failed");
  }
};
