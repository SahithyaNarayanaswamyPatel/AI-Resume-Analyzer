import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Award, ChevronRight, CheckCircle } from "lucide-react";
import { Button } from "../../../components/ui/button";
import AuthForm from "../../../components/user/AuthForm";
//import { isLoggedIn } from "../../utils/auth";

const Landing = () => {
  const navigate = useNavigate();
  console.log('hello');
  

  // useEffect(() => {
  //   if (isLoggedIn()) {
  //     navigate("/dashboard");
  //   }
  // }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div className="text-xl font-bold text-blue-600 flex items-center gap-2">
            <Award size={24} />
            HireNeu
          </div>
          <Button
            variant="ghost"
            className="text-blue-600 hover:bg-blue-100"
            onClick={() =>
              window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })
            }
          >
            Sign In <ChevronRight size={16} className="ml-1" />
          </Button>
        </header>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center my-16">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">
                Optimize Your Resume & Career Fit with AI
              </h1>
              <p className="text-xl text-gray-600">
                Get your resume ATS score and analyze your job fit through our AI-powered tools.
              </p>
            </div>

            <div className="space-y-4">
              {[
                ["ATS Compatibility Analysis", "Get your resume scored by ATS-style algorithms."],
                ["Job Fit Assessment", "See how well your skills match job requirements."],
                ["Personalized Recommendations", "Get tips to improve your resume and application."],
              ].map(([title, desc], idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle className="text-green-500 mt-1 flex-shrink-0" size={20} />
                  <div>
                    <h3 className="font-medium text-gray-900">{title}</h3>
                    <p className="text-gray-600">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-lg px-6 py-6 h-auto"
              onClick={() =>
                window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })
              }
            >
              Get Started Now <ChevronRight size={20} className="ml-1" />
            </Button>
          </div>

          {/* Score Card */}
          <div className="relative">
            <div className="absolute -z-10 inset-0 bg-gradient-to-tr from-blue-100 to-blue-50 rounded-3xl transform rotate-6 opacity-60" />
            <div className="relative bg-white rounded-xl shadow-lg border border-gray-100">
              <div className="p-6 border-b flex items-center">
                <FileText className="text-blue-600 mr-2" size={20} />
                <h3 className="font-semibold">Resume Analysis</h3>
              </div>
              <div className="p-6 space-y-3">
                <ScoreItem label="ATS Compatibility" value="82%" />
                <ScoreItem label="Keywords Match" value="90%" />
                <ScoreItem label="Format" value="85%" />
                <ScoreItem label="Content Quality" value="75%" />
                <ScoreItem label="Contact Information" value="80%" />
                <div className="mt-6 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                  Add more quantifiable achievements to improve your score!
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Steps */}
        <section className="mt-20 mb-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">How It Works</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Our AI analyzes your resume and skills to help you stand out to employers.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {[
            ["Upload Your Resume", "Upload your resume in PDF or DOCX format."],
            ["Take Questionnaire", "Answer a few questions to help us assess fit."],
            ["Get Your Results", "Receive a detailed analysis and recommendations."],
          ].map(([title, desc], idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-sm p-6 border">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold mb-4">
                {idx + 1}
              </div>
              <h3 className="text-xl font-medium mb-2">{title}</h3>
              <p className="text-gray-600">{desc}</p>
            </div>
          ))}
        </div>

        {/* Auth Form Section */}
        <div id="login" className="max-w-md mx-auto py-12">
          <AuthForm />
        </div>
      </div>
    </div>
  );
};

const ScoreItem = ({ label, value }) => (
  <div className="flex justify-between items-center text-sm">
    <span>{label}</span>
    <span className="font-medium text-green-600">{value}</span>
  </div>
);

export default Landing;
