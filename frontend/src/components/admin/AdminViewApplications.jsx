import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/button";
import { fetchApplicationsByJobId } from "../../services/admin-services/fetch-applications.services";
import { fetchAnalysisByJobAndEmail } from "../../services/admin-services/fetch-analysis.services";

const AdminViewApplications = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const jobId = new URLSearchParams(location.search).get("jobId");

  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApps = async () => {
      try {
        const data = await fetchApplicationsByJobId(jobId);
        setJobTitle(data.jobTitle || "");

        const sortedApps = [...(data.applications || [])].sort((a, b) => {
          const scoreA = a.analysis?.atsScore?.final_ats_score ?? 0;
          const scoreB = b.analysis?.atsScore?.final_ats_score ?? 0;
          return scoreB - scoreA;
        });

        setApplications(sortedApps);
      } catch (err) {
        console.error("Error fetching apps:", err.message);
      } finally {
        setLoading(false);
      }
    };

    if (jobId) loadApps();
  }, [jobId]);

const handleViewDetails = async (app) => {
  try {
    localStorage.setItem("selectedUserEmail", app.email);
    localStorage.setItem("selectedUserId", app.userId);

    const data = await fetchAnalysisByJobAndEmail(jobId, app.email);

    if (data.status === "success") {
      localStorage.setItem("selectedAnalysisData", JSON.stringify(data.analysisData));
      localStorage.setItem("resumeId", data.analysisData.resumeId);         // ✅ Save this
      localStorage.setItem("resumeName", data.analysisData.resumeName);     // ✅ Save this
      navigate(`/admin/application-analysis?applicationId=${app.applicationId}&jobId=${jobId}`);
    } else {
      alert("Analysis data not found.");
    }
  } catch (err) {
    console.error("❌ Failed to fetch analysis:", err.message);
    alert("Error fetching analysis.");
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-10 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Applications</h1>
            {jobTitle && (
              <p className="text-sm text-gray-600 mt-1">
                Job Title: <span className="font-medium">{jobTitle}</span>
              </p>
            )}
          </div>
          <Button variant="ghost" onClick={() => navigate("/admin/posted-jobs")}>
            <ArrowLeft className="mr-1 h-5 w-5" /> Back
          </Button>
        </div>

        {loading ? (
          <p className="text-gray-600 text-center">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="text-gray-500 text-center">No applications found.</p>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app.applicationId} className="bg-white p-4 rounded-lg shadow border border-blue-100">
                <p className="font-semibold text-lg text-gray-900">Application ID: {app.applicationId}</p>
                <p className="text-sm text-gray-600 mt-1">
                  ATS Score:{" "}
                  <span className="text-blue-700 font-semibold">
                    {app.analysis?.atsScore?.final_ats_score ?? "N/A"}
                  </span>
                </p>
                <div className="mt-3 text-right">
                  <Button variant="outline" onClick={() => handleViewDetails(app)}>
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminViewApplications;
