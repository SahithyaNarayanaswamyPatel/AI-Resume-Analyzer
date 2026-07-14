import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { uploadResume, getSimilarityAndAtsScore } from "../../services/user-services/resume.services";
import { toast } from "../ui/use-toast";
import { FileText, ArrowRight, CheckCircle, Award, UploadCloud } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "../ui/card";

const ApplicationDetails = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobId = searchParams.get("id");
  const email = localStorage.getItem("email");

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeName, setResumeName] = useState("");
  const [resumeId, setResumeId] = useState(null);
  const [atsScore, setAtsScore] = useState(null);
  const [similarityScore, setSimilarityScore] = useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isScoring, setIsScoring] = useState(false);

  const handleResumeUpload = async () => {
    if (!resumeFile || !resumeName) {
      toast({ title: "Missing", description: "Upload resume and enter name", variant: "destructive" });
      return;
    }
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("resumeName", resumeName);

      const res = await uploadResume(formData);
      setResumeId(res.resumeId);
      toast({ title: "Uploaded", description: res.message });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleMatchClick = async () => {
    if (!resumeId) return;
    try {
      setIsScoring(true);
      const res = await getSimilarityAndAtsScore({ resumeId, resumeName, email, jobId });
      setSimilarityScore(res.similarityScore);
      setAtsScore(res.atsScore);
      toast({ title: "Matched", description: `Similarity: ${res.similarityScore}% and ATS Score: ${res.atsScore}%` });
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsScoring(false);
    }
  };

  const getColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getProgressColor = (score) => {
    if (score >= 80) return "#16a34a";
    if (score >= 60) return "#facc15";
    return "#ef4444";
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-10 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Job Application</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-gray-700 mb-3 bg-indigo-50 border-l-4 border-indigo-400 p-3 rounded">
            📊 <strong>Want to improve your chances?</strong> Use our Match feature to analyze how well your resume aligns with the job description and get your similarity score instantly!
          </div>

          <div className="grid md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block mb-1 font-medium">Resume Name</label>
              <input
                type="text"
                className="w-full border px-3 py-2 rounded"
                value={resumeName}
                onChange={(e) => setResumeName(e.target.value)}
                placeholder="e.g., SAP Resume"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Upload Resume</label>
              <input
                type="file"
                onChange={(e) => setResumeFile(e.target.files[0])}
                className="block"
                accept=".pdf,.docx"
              />
            </div>
          </div>

          <div className="flex gap-4 justify-end mt-4">
            <Button
              onClick={handleResumeUpload}
              disabled={isUploading}
              className="bg-violet-600 text-white"
            >
              <UploadCloud className="mr-2 h-4 w-4" />
              {isUploading ? "Uploading..." : "Upload"}
            </Button>

            <Button
              onClick={handleMatchClick}
              disabled={!resumeId || isScoring}
              className="bg-indigo-600 text-white"
            >
              {isScoring ? "Matching..." : "Match"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {similarityScore !== null && atsScore !== null && (
        <Card className="animate-fade-in border shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">Resume Scores</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            {/* Similarity Score */}
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-200"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="transition-all duration-700"
                  stroke={getProgressColor(similarityScore)}
                  strokeWidth="4"
                  strokeDasharray={`${similarityScore}, 100`}
                  fill="none"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${getColor(similarityScore)}`}>
                {similarityScore.toFixed(1)}%
              </span>
            </div>
            <div className="text-muted-foreground text-sm text-center">
              Similarity Score: Shows how well your resume matches the job description.
            </div>

            {/* ATS Score */}
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-200"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="transition-all duration-700"
                  stroke={getProgressColor(atsScore)}
                  strokeWidth="4"
                  strokeDasharray={`${atsScore}, 100`}
                  fill="none"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${getColor(atsScore)}`}>
                {atsScore.toFixed(1)}%
              </span>
            </div>
            <div className="text-muted-foreground text-sm text-center">
              ATS Score: Shows how optimized your resume is for ATS (Applicant Tracking System).
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => navigate("/suggestions")}
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Make it ATS Friendly
              </Button>

              <Button
                onClick={() => navigate("/questionnaires")}
                className="bg-violet-600 text-white"
              >
                Proceed <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ApplicationDetails;
