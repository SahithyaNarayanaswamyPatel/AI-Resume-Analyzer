import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchResumeLink = async ({ resumeId, resumeName, email }) => {
  console.log("📤 Fetching resume link with:", {
    resumeId,
    resumeName,
    email,
  });

  try {
    const response = await axios.get(`${BASE_URL}/api/admin/resume/get-resume-link`, {
      params: {
        resumeId: resumeId.trim(),
        resumeName: resumeName.trim(),
        email: email.trim(),
      },
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    });

    return response.data;
  } catch (err) {
    console.error("❌ Error in fetchResumeLink:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Failed to fetch resume link.");
  }
};

