import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const submitAnswers = async ({ resumeId, resumeName, jobId, answers }) => {
  try {
    // Format the answers to match the backend schema
    const formattedAnswers = answers.map((answer) => {
      if (answer.questionType === "mcq") {
        return {
          questionType: "mcq",
          question: answer.question,
          answer: answer.selectedAnswer, // The selected answer for MCQ
        };
      }

      if (answer.questionType === "descriptive") {
        return {
          questionType: "descriptive",
          question: answer.question,
          answer: answer.userAnswer, // The user's typed response for descriptive questions
        };
      }

      return {}; // For any other case, just return an empty object
    });

    // Log the formatted answers before sending the request
    console.log("Formatted answers:", formattedAnswers);

    const response = await axios.post(
      `${BASE_URL}/api/questionnaires/submit_questionnaires`,
      {
        jobId,
        resume_name: resumeName,
        resume_id: resumeId,
        answers: formattedAnswers,
      },
      {
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
      }
    );

    return response.data; // Return the API response with status and message
  } catch (err) {
    console.error("Submit error:", err);
    throw new Error(err.response?.data?.message || "Failed to submit questionnaire answers.");
  }
};

