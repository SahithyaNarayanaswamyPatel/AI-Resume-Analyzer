import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchResumeLink } from "../../services/admin-services/get-resume-link.services";
import { Button } from "../../components/ui/button";
import { ArrowLeft } from "lucide-react";

const ViewResumeLink = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};
  const resumeId = state.resumeId || localStorage.getItem("resumeId");
  const resumeName = state.resumeName || localStorage.getItem("resumeName");
  const email = state.email || localStorage.getItem("selectedUserEmail");
  console.log(resumeId, resumeName, email)

  const [resumeUrl, setResumeUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  const loadResumeLink = async () => {
    try {
        console.log("💡 Final Request Payload:", {
  resumeId,
  resumeName,
  email,
});

      const data = await fetchResumeLink({
        resumeId: resumeId?.trim(),
        resumeName: resumeName?.trim(),
        email: email?.trim(),
      });

      if (data.status === "success") {
        setResumeUrl(data.resumeUrl);
      } else {
        setError("Failed to fetch resume link.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (resumeId && resumeName && email) {
    loadResumeLink();
  } else {
    setError("Missing required parameters.");
    setLoading(false);
  }
}, [resumeId, resumeName, email]);


  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">Resume File</h1>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading resume link...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="bg-white border p-4 rounded shadow">
          <p className="text-gray-800 font-medium mb-2">Resume Link:</p>
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline break-words"
          >
            {resumeUrl}
          </a>
        </div>
      )}
    </div>
  );
};

export default ViewResumeLink;
