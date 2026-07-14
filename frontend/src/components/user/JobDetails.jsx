import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { uploadResume, getSimilarityAndAtsScore } from "../../services/user-services/resume.services";
import { toast } from "../ui/use-toast";
import { ArrowRight, CheckCircle, UploadCloud } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "../ui/card";

const JobDetails = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const jobId = searchParams.get("id");
  const email = localStorage.getItem("email");

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeName, setResumeName] = useState("");
  const [resumeId, setResumeId] = useState(null);
  const [similarityScore, setSimilarityScore] = useState(null);
  const [atsScore, setAtsScore] = useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isScoring, setIsScoring] = useState(false);
  const [showButtons, setShowButtons] = useState(false);  // Track whether to show buttons
  const [hasProceeded, setHasProceeded] = useState(false);

useEffect(() => {
  const savedJobId = localStorage.getItem("jobId");
  const savedFromSuggestions = location.state?.fromSuggestions;

  if (savedFromSuggestions && savedJobId === jobId) {
    const savedScore = localStorage.getItem("similarityScore");
    const savedATSScore = localStorage.getItem("atsScore");
    const savedResumeId = localStorage.getItem("resumeId");
    const savedResumeName = localStorage.getItem("resumeName");

    if (savedScore && savedATSScore && savedResumeId && savedResumeName) {
      setSimilarityScore(parseFloat(savedScore));
      setAtsScore(parseFloat(savedATSScore));
      setResumeId(savedResumeId);
      setResumeName(savedResumeName);
      setShowButtons(true); // ✅ Ensure buttons are shown when coming back
    }
  } else {
    // Reset only if not returning from suggestions
    localStorage.removeItem("similarityScore");
    localStorage.removeItem("atsScore");
    localStorage.removeItem("resumeId");
    localStorage.removeItem("resumeName");
    localStorage.removeItem("jobId");

    setSimilarityScore(null);
    setAtsScore(null);
    setResumeId(null);
    setResumeName("");
    setShowButtons(false); // ✅ Also reset buttons visibility
  }
}, [jobId, location]);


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

      localStorage.setItem("resumeName", resumeName);
      localStorage.setItem("jobId", jobId);
      localStorage.setItem("resumeId", res.resumeId);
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
      const { similarityScore, atsScore } = await getSimilarityAndAtsScore({ resumeId, resumeName, email, jobId });
      setSimilarityScore(similarityScore);
      setAtsScore(atsScore);
      setShowButtons(true);  // Show the buttons after the match is complete

      localStorage.setItem("similarityScore", similarityScore);
      localStorage.setItem("atsScore", atsScore);
      localStorage.setItem("resumeName", resumeName);
      localStorage.setItem("jobId", jobId);
      toast({ title: "Matched", description: `Similarity: ${similarityScore}% and ATS: ${atsScore}%` });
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
          <div className="text-sm text-gray-700 bg-indigo-50 border-l-4 border-indigo-400 p-3 rounded">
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
                className="w-full text-sm"
                accept=".pdf,.docx"
              />
            </div>
          </div>

          <div className="flex gap-4 justify-end mt-4">
            <Button
              onClick={handleResumeUpload}
              disabled={isUploading}
              className="bg-violet-600 text-white w-32"
            >
              <UploadCloud className="mr-2 h-4 w-4" />
              {isUploading ? "Uploading..." : "Upload"}
            </Button>

            <Button
              onClick={handleMatchClick}
              disabled={!resumeId || isScoring}
              className="bg-indigo-600 text-white w-32"
            >
              {isScoring ? "Matching..." : "Match"}
            </Button>
          </div>
        </CardContent>
      </Card>

    <div className="flex gap-6 justify-center">
  {/* Show Similarity Score */}
  {similarityScore !== null && (
    <Card className="animate-fade-in border shadow-md w-[300px] h-[300px] flex flex-col justify-between">
      <CardHeader className="flex justify-center items-center">
        <CardTitle className="text-xl">Resume Similarity Score</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-4">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-gray-200"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="transition-all duration-700"
              stroke={getProgressColor(similarityScore)}
              strokeWidth="4"
              strokeDasharray={`${similarityScore}, 100`}
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${getColor(similarityScore)}`}>
            {isNaN(similarityScore) || similarityScore === null ? "0" : similarityScore.toFixed(1)}%
          </span>
        </div>
        <p className="text-muted-foreground text-sm text-center">
          This score shows how well your resume matches the job description.
        </p>
      </CardContent>
    </Card>
  )}

  {/* Show ATS Score */}
  {atsScore !== null && (
    <Card className="animate-fade-in border shadow-md w-[300px] h-[300px] flex flex-col justify-between">
      <CardHeader className="flex justify-center items-center">
        <CardTitle className="text-xl">ATS Score</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-4">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-gray-200"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="transition-all duration-700"
              stroke={getProgressColor(atsScore)}
              strokeWidth="4"
              strokeDasharray={`${atsScore}, 100`}
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${getColor(atsScore)}`}>
            {isNaN(atsScore) || atsScore === null ? "0" : atsScore.toFixed(1)}%
          </span>
        </div>
        <p className="text-muted-foreground text-sm text-center">
          This score shows how well your resume is optimized for ATS.
        </p>
      </CardContent>
    </Card>
  )}
</div>


      {/* Show Buttons after Match */}
      {showButtons && (
        <div className="flex gap-4 justify-center mt-4">
          <Button
            variant="outline"
            onClick={() => {
              navigate(
                `/suggestions?resumeName=${encodeURIComponent(resumeName)}&jobId=${encodeURIComponent(jobId)}`,
                { state: { fromSuggestions: true } }
              );
            }}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Make it ATS Friendly
          </Button>

          <Button
  onClick={() => {
    if (hasProceeded) return;
    setHasProceeded(true);
    navigate(`/questionnaires`, { state: { resumeId, resumeName, jobId } });
  }}
  className="bg-violet-600 text-white"
>
  Proceed <ArrowRight className="ml-2 h-4 w-4" />
</Button>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
