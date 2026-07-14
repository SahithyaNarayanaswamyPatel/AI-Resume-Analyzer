import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";

const AdminApplicationAnalysis = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = localStorage.getItem("selectedUserEmail");
  const analysis = JSON.parse(localStorage.getItem("selectedAnalysisData"));

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-gray-800">Resume Analysis</h1>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
      </div>

      {!analysis ? (
        <p className="text-center text-red-500">No analysis available.</p>
      ) : (
        <Card className="border border-blue-300">
          <CardHeader>
            <CardTitle className="text-center text-lg font-semibold text-blue-700">
              ATS and Questionnaire Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Scores */}
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-500">ATS Score</p>
                <p className="text-2xl font-bold text-green-700">
                  {analysis.atsScore?.final_ats_score ?? "N/A"}%
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Semantic Similarity</p>
                <p className="text-2xl font-bold text-blue-600">
                  {analysis.atsScore?.semantic_similarity_score ?? "N/A"}%
                </p>
              </div>
            </div>

            {/* Final Summary */}
            {analysis.questionnaireAnalysis?.evaluation && (
              <div className="text-center space-y-2">
                <p className="text-sm text-gray-600 italic">
                  {analysis.questionnaireAnalysis.evaluation.finalSummary}
                </p>
                <p className="text-sm font-medium text-gray-700">
                  Overall Score:{" "}
                  <span className="text-indigo-700 font-semibold">
                    {analysis.questionnaireAnalysis.evaluation.overallScore}/100
                  </span>
                </p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Button variant="outline" className="border-blue-600 text-blue-700">
                View Candidate Portfolio
              </Button>
              <Button
  variant="outline"
  className="border-blue-600 text-blue-700"
  onClick={() => {
    navigate("/admin/view-resume-link");
  }}
>
  View Candidate Resume
</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminApplicationAnalysis;
