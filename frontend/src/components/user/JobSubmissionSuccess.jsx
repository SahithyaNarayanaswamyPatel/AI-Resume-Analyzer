import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { FileText, Briefcase, CheckCircle } from "lucide-react";
import { generatePortfolio } from "../../services/user-services/generatePortfolio.services";

const JobSubmissionSuccess = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // Error state

  const handleJobSearch = () => {
    navigate("/jobs"); // Navigate to job listings
  };

  // const handleCreatePortfolio = async () => {
  //   setLoading(true);
  //   setError(""); // Reset error state

  //   const resumeName = localStorage.getItem("resumeName");

  //   if (!resumeName) {
  //     alert("Resume name not found in localStorage. Please ensure the resume is available.");
  //     setLoading(false);
  //     return;
  //   }

  //   try {
      

  //     if (resumeName) {
  //       // Redirect to the newly created portfolio page
  //       navigate(`/portfolio/${resumeName}`);
  //     } else {
  //       setError("Error navigating no resumeName");  // Show error message if portfolio generation fails
  //     }
  //   } catch (error) {
  //     setError("Failed to generate portfolio, please try again later.");
  //   } finally {
  //     setLoading(false);  // Set loading to false after API call
  //   }
  // };
const handleCreatePortfolio = async () => {
  setLoading(true);
  setError("");

  const resumeName = localStorage.getItem("resumeName");

  if (!resumeName) {
    alert("Resume name not found in localStorage.");
    setLoading(false);
    return;
  }

  try {
    const htmlContent = await generatePortfolio(resumeName);

    navigate(`/portfolio/${resumeName}`, { state: { htmlContent } });
  } catch (error) {
    setError("Failed to generate portfolio, please try again later.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="max-w-xl mx-auto py-16 px-6">
      <Card className="overflow-hidden border-0 shadow-xl bg-white animate-fade-in">
        <div className="h-2 bg-green-500"></div>

        <CardHeader className="text-center pb-4">
          <div className="mx-auto bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <CardTitle className="text-3xl font-semibold text-gray-800">Success!</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <CardDescription className="text-center text-lg text-gray-700">
            Your answers have been submitted successfully, and your application is in process.
          </CardDescription>

          {/* Display error message */}
          {error && (
            <div className="text-red-600 text-center">
              <p>{error}</p>
            </div>
          )}

          <div className="space-y-4 pt-8">
            <Button
              onClick={handleJobSearch}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium py-3 rounded-lg shadow-md flex items-center justify-center gap-3"
            >
              <Briefcase className="h-5 w-5" />
              Apply for Other Jobs
            </Button>

            <Button
              onClick={handleCreatePortfolio}
              variant="outline"
              className="w-full border-brand-200 hover:bg-brand-50 text-brand-700 font-medium py-3 rounded-lg shadow-md flex items-center justify-center gap-3"
              disabled={loading} // Disable while loading
            >
              <FileText className="h-5 w-5" />
              {loading ? "Generating Portfolio..." : "Make My Portfolio"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobSubmissionSuccess;
