import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import EduQuizLogo from "@/components/EduQuizLogo";
import { ChevronLeft, ChevronRight, Clock, Send } from "lucide-react";
import { quizQuestions, isMcq } from "@/lib/quizConfig";

const QuizPage = () => {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(45 * 60); // 45 minutes in seconds
  const [quizLocked, setQuizLocked] = useState(false);
  const [studentData, setStudentData] = useState<any>(null);

  useEffect(() => {
    // Get student data
    const storedData = localStorage.getItem("studentData");
    if (!storedData) {
      // If accessing via direct route, create dummy data
      if (window.location.pathname === "/quiz/direct") {
        const dummyData = {
          fullName: "Direct Access Student",
          studentNumber: `DIRECT${Date.now()}`,
          faculty: "Education"
        };
        localStorage.setItem("studentData", JSON.stringify(dummyData));
        setStudentData(dummyData);
      } else {
        navigate("/");
        return;
      }
    } else {
      setStudentData(JSON.parse(storedData));
    }

    // Timer
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setQuizLocked(true);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQ = quizQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;

  const handleAnswer = (value: string) => {
    if (quizLocked) return;
    setAnswers({ ...answers, [currentQ.id]: value });
  };

  const handleNext = () => {
    if (quizLocked) return;
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (quizLocked) return;
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    // Check if all questions are answered
    const unansweredQuestions = quizQuestions.filter(question => 
      !answers[question.id] || answers[question.id].trim() === ""
    );

    if (unansweredQuestions.length > 0) {
      toast({
        title: "Incomplete Quiz",
        description: `Please answer all questions before submitting. ${unansweredQuestions.length} question(s) remaining.`,
        variant: "destructive"
      });
      return;
    }

    // Calculate auto score for MCQ questions using per-option points
    let autoScore = 0;
    let totalMcq = 0;
    quizQuestions.forEach(question => {
      if (isMcq(question)) {
        totalMcq += question.maxPoints;
        const answerIndex = parseInt(answers[question.id]);
        if (!Number.isNaN(answerIndex) && question.optionPoints[answerIndex] !== undefined) {
          autoScore += question.optionPoints[answerIndex];
        }
      }
    });

    // Store submission data
    const submission = {
      studentData,
      answers,
      autoScore,
      totalMcq,
      submittedAt: new Date().toISOString(),
      id: Date.now()
    };

    // Get existing submissions
    const existingSubmissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    existingSubmissions.push(submission);
    localStorage.setItem("submissions", JSON.stringify(existingSubmissions));

    navigate("/success");
  };

  if (!studentData) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-accent-light">
      <div className="container mx-auto px-2 md:px-4 py-4 md:py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 md:mb-6 gap-2">
          <EduQuizLogo size="sm" />
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-foreground">
              <Clock className="h-4 w-4" />
              <span className="font-mono font-semibold text-sm md:text-base">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="max-w-4xl mx-auto mb-4 md:mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs sm:text-sm font-medium">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </span>
            <span className="text-xs sm:text-sm text-muted-foreground">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2 md:h-3" />
        </div>

        {/* Question Card */}
        <div className="max-w-4xl mx-auto">
          <Card className="edu-card">
            <CardContent className="p-4 md:p-8">
              <div className="mb-4 md:mb-6">
                <h2 className="text-lg md:text-xl font-heading font-semibold mb-4">
                  {currentQ.question}
                </h2>
                
                {currentQ.type === "mcq" ? (
                  <RadioGroup 
                    value={answers[currentQ.id] || ""} 
                    onValueChange={handleAnswer}
                    className="space-y-3"
                    disabled={quizLocked}
                  >
                    {currentQ.options?.map((option, index) => (
                      <div key={index} className="quiz-option p-3 md:p-4" data-selected={answers[currentQ.id] === index.toString()}>
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                          <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-sm md:text-base">
                            {option}
                          </Label>
                        </div>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <div className="space-y-3">
                    <Textarea
                      placeholder={quizLocked ? "Time expired - quiz locked" : "Type your answer here..."}
                      value={answers[currentQ.id] || ""}
                      onChange={(e) => handleAnswer(e.target.value)}
                      rows={6}
                      className="resize-none"
                      disabled={quizLocked}
                    />
                    <p className="text-sm text-muted-foreground">
                      Maximum {currentQ.maxWords} words
                    </p>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0 || quizLocked}
                  className="flex items-center gap-2 w-full sm:w-auto order-2 sm:order-1"
                  size="sm"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <span className="text-xs sm:text-sm text-muted-foreground text-center order-1 sm:order-2">
                  {studentData.fullName} • {studentData.faculty}
                </span>

                {currentQuestion === quizQuestions.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    className="btn-success flex items-center gap-2 w-full sm:w-auto order-3"
                    size="sm"
                  >
                    <Send className="h-4 w-4" />
                    Submit Quiz
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    className="btn-hero flex items-center gap-2 w-full sm:w-auto order-3"
                    disabled={quizLocked}
                    size="sm"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;