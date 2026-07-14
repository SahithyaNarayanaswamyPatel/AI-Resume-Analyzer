import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchGeneratedQuestions } from "../../services/user-services/questionnaire.services";
import { toast } from "../ui/use-toast";
import { Button } from "../ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "../ui/card";
import { Progress } from "../ui/progress";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import ProgressLoader from "../ui/progress-loader";
import { submitAnswers } from "../../services/user-services/submitAnswers.services";
import { applyForJob } from "../../services/user-services/applyJob.services";

const Questionnaires = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("jobId") || localStorage.getItem("jobId");

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const resumeId = localStorage.getItem("resumeId");
  const resumeName = localStorage.getItem("resumeName");

  // ✅ Flag to prevent duplicate API call
  const hasFetched = useRef(false);

  useEffect(() => {
    const loadQuestions = async () => {
      if (!jobId || !resumeId || !resumeName) {
        toast({ title: "Error", description: "Missing jobId, resumeId, or resumeName.", variant: "destructive" });
        return;
      }

      if (hasFetched.current) return;
      hasFetched.current = true;

      try {
        const data = await fetchGeneratedQuestions(jobId, resumeId, resumeName);
        if (data.questions && data.questions.length > 0) {
          setQuestions(data.questions);
        } else {
          toast({ title: "No questions found", description: "Please try again later." });
        }
      } catch (err) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [jobId, resumeId, resumeName]);

  const handleAnswer = (value) => {
    const question = questions[currentQuestion];
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestion] = {
      questionType: question.questionType,
      question: question.question,
      selectedAnswer: question.questionType === "mcq" ? value : undefined,
      userAnswer: question.questionType === "descriptive" ? value : undefined,
    };
    setAnswers(updatedAnswers);
  };

  const nextQuestion = () => setCurrentQuestion((prev) => prev + 1);
  const previousQuestion = () => setCurrentQuestion((prev) => prev - 1);

 const handleSubmit = async () => {
  const unanswered = questions.filter(q => !answers.find(a => a.question === q.question));
  if (unanswered.length > 0) {
    toast({ title: "Incomplete", description: "Please answer all questions.", variant: "destructive" });
    return;
  }

  setSubmitting(true);

  try {
    const result = await submitAnswers({ resumeId, resumeName, jobId, answers });
    toast({ title: "Answers Submitted", description: result.message });

    // ✅ Call Apply Job API
    const applyResult = await applyForJob({ jobId, resumeName, resumeId });
    toast({ title: "Application Submitted", description: applyResult.message });

    // ✅ Navigate only after both succeed
    navigate("/job-fit-results");
  } catch (err) {
    console.error('Submission error:', err);
    toast({ title: "Error", description: err.message, variant: "destructive" });
  } finally {
    setSubmitting(false);
  }
};

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const question = questions[currentQuestion];
  const currentAnswer = answers[currentQuestion]?.selectedAnswer || answers[currentQuestion]?.userAnswer || "";

  if (loading || !questions.length || !question) return <ProgressLoader />;

  return (
    <Card className="w-full max-w-2xl mx-auto animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold text-brand-700">Personality Assessment</CardTitle>
          <div className="text-sm text-gray-500">
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>
        <CardDescription>
          Help us understand you better to find the perfect job match.
        </CardDescription>
        <Progress value={progress} className="mt-2" />
      </CardHeader>

      <CardContent className="space-y-6">
        <h3 className="text-lg font-medium mb-4">{question.question}</h3>

        {question.questionType === "mcq" ? (
          <RadioGroup value={currentAnswer} onValueChange={handleAnswer} className="space-y-3">
            {Object.entries(question)
              .filter(([key]) => /^option[A-Z]$/.test(key))
              .map(([key, value]) => (
                <div key={key} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <RadioGroupItem value={value} id={key} />
                  <Label htmlFor={key} className="cursor-pointer flex-1">{value}</Label>
                </div>
              ))}
          </RadioGroup>
        ) : (
          <Textarea
            value={currentAnswer}
            onChange={(e) => handleAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="min-h-[150px] resize-none"
          />
        )}
      </CardContent>

      <CardFooter className="flex justify-between pt-6">
        <Button variant="outline" onClick={previousQuestion} disabled={currentQuestion === 0}>
          Previous
        </Button>
        {currentQuestion < questions.length - 1 ? (
          <Button onClick={nextQuestion} disabled={!currentAnswer} className="bg-brand-600 hover:bg-brand-700">
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={!currentAnswer || submitting} className="bg-brand-600 hover:bg-brand-700">
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default Questionnaires;
