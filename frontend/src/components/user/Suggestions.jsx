import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getSuggestions } from "../../services/user-services/suggestion.services";
import { toast } from "../ui/use-toast";
import { Button } from "../ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { CheckCircle, Star, Lightbulb, FileCheck2 } from "lucide-react";
import Loader from "../ui/loader";

const Suggestions = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const resumeNameParam = searchParams.get("resumeName");
  const jobIdParam = searchParams.get("jobId");

  const resumeName = resumeNameParam || localStorage.getItem("resumeName");
  const jobId = jobIdParam || localStorage.getItem("jobId");

  const [suggestions, setSuggestions] = useState([]);
  const [similarityScore, setSimilarityScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false); // New guard

  useEffect(() => {
    if (resumeName) localStorage.setItem("resumeName", resumeName);
    if (jobId) localStorage.setItem("jobId", jobId);

    const fetchSuggestions = async () => {
      if (!resumeName || !jobId) {
        toast({
          title: "Missing parameters",
          description: "Resume name or Job ID is missing.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      try {
        const data = await getSuggestions(resumeName, jobId);
        if (data && Array.isArray(data.suggestions)) {
          setSuggestions(data.suggestions);
          setSimilarityScore(data.similarityScore || 0);
        } else {
          setSuggestions([]);
          toast({ title: "No suggestions", description: "Empty or invalid response." });
        }
      } catch (err) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
        setHasLoaded(true); // Now safe to render
      }
    };

    fetchSuggestions();
  }, [resumeName, jobId]);

  if (loading || !hasLoaded) return <Loader />;

  return (
    <div className="min-h-[90vh] w-full bg-gradient-to-br from-blue-50 via-brand-50 to-purple-100 py-12 px-4 flex flex-col items-center animate-fade-in">
      <div className="max-w-2xl w-full text-center mb-10">
        <div className="inline-block px-4 py-2 bg-purple-100 rounded-full text-brand-700 font-semibold shadow-sm mb-3 text-sm">
          <Lightbulb size={18} className="inline-block mb-0.5 mr-1 text-brand-600" />
          AI Suggestions
        </div>
        <h2 className="text-3xl font-bold mb-2 text-gray-900 font-playfair">Make Your Resume Stand Out</h2>
        <p className="text-lg text-gray-700 mb-1">
          These personalized recommendations will help you boost your job match!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mb-10">
        <Card className="shadow-lg border-brand-200 hover:shadow-2xl bg-white hover:scale-105 transition-transform duration-200">
          <CardHeader className="flex flex-row items-center gap-2 mb-1">
            <FileCheck2 size={22} className="text-brand-600" />
            <CardTitle className="text-xl">Resume Improvements</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 mt-2">
              {suggestions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-base text-gray-700">
                  <CheckCircle className="text-green-500 mt-1" size={18} />
                  <span><strong>{item.sectionName}:</strong> {item.suggestion}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-yellow-200 hover:shadow-2xl bg-white hover:scale-105 transition-transform duration-200">
          <CardHeader className="flex flex-row items-center gap-2 mb-1">
            <Star size={21} className="text-yellow-400" />
            <CardTitle className="text-xl">Keywords to Focus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, 6).map((item, idx) => (
                <div
                  key={idx}
                  className="bg-yellow-50 text-yellow-900 font-semibold px-4 py-1 rounded-full shadow text-sm hover:bg-yellow-100 transition"
                >
                  {item.sectionName}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Button
        size="lg"
        className="bg-brand-600 text-white font-semibold rounded-xl shadow-lg px-8 py-2 mt-2 hover:bg-brand-700 text-lg"
        onClick={() => navigate(`/job-details?id=${jobId}`, { state: { fromSuggestions: true } })}
      >
        Back to Job Details
      </Button>
    </div>
  );
};

export default Suggestions;
