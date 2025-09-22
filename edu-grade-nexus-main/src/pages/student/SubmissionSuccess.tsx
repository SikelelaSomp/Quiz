import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EduQuizLogo from "@/components/EduQuizLogo";
import { CheckCircle, Trophy, Clock, FileText, Award } from "lucide-react";
import { quizQuestions, isMcq } from "@/lib/quizConfig";

const SubmissionSuccess = () => {
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState<any>(null);
  const [mcqScore, setMcqScore] = useState<{ autoScore: number; totalMcq: number; percent: number } | null>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const storedData = localStorage.getItem("studentData");
    if (!storedData) {
      navigate("/");
      return;
    }
    const parsed = JSON.parse(storedData);
    setStudentData(parsed);

    // Find the latest submission for this student and compute MCQ percentage
    const allSubs = JSON.parse(localStorage.getItem("submissions") || "[]");
    const latestForStudent = allSubs
      .filter((s: any) => s.studentData?.studentNumber === parsed.studentNumber)
      .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0];

    if (latestForStudent) {
      const autoScore: number = latestForStudent.autoScore ?? 0;
      // totalMcq may not exist on legacy submissions; compute if needed
      let totalMcq: number = latestForStudent.totalMcq ?? 0;
      if (!totalMcq) {
        totalMcq = quizQuestions.filter(isMcq).reduce((sum, q) => sum + q.maxPoints, 0);
      }
      const percent = totalMcq > 0 ? (autoScore / totalMcq) * 100 : 0;
      setMcqScore({ autoScore, totalMcq, percent });
    }

    // Hide confetti after animation
    const timer = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, [navigate]);


  if (!studentData) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-success-light via-background to-primary-light relative overflow-hidden">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="confetti bg-accent"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                width: `${Math.random() * 10 + 5}px`,
                height: `${Math.random() * 10 + 5}px`,
              }}
            />
          ))}
        </div>
      )}

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <EduQuizLogo size="lg" />
        </div>

        {/* Success Card */}
        <div className="max-w-2xl mx-auto">
          <Card className="edu-card text-center">
            <CardContent className="p-12">
              {/* Success Icon */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <CheckCircle className="h-24 w-24 text-success mx-auto animate-[scale-in_0.5s_ease-out]" />
                  <div className="absolute inset-0 animate-ping">
                    <CheckCircle className="h-24 w-24 text-success opacity-20" />
                  </div>
                </div>
              </div>

              {/* Success Message */}
              <h1 className="text-3xl font-heading font-bold text-foreground mb-4">
                Congratulations, {studentData.fullName}! 🎉
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8">
                Your quiz has been submitted successfully. Your responses have been recorded and will be reviewed by your instructor.
              </p>

              {/* Student Info Summary */}
              <div className="bg-muted/50 rounded-lg p-6 mb-8">
                <h3 className="font-heading font-semibold mb-4 flex items-center justify-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Submission Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Student Number:</span>
                    <p className="text-muted-foreground">{studentData.studentNumber}</p>
                  </div>
                  <div>
                    <span className="font-medium">Faculty:</span>
                    <p className="text-muted-foreground">{studentData.faculty}</p>
                  </div>
                  <div>
                    <span className="font-medium">Submitted:</span>
                    <p className="text-muted-foreground">{new Date().toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="font-medium">Time:</span>
                    <p className="text-muted-foreground">{new Date().toLocaleTimeString()}</p>
                  </div>
                </div>
                {mcqScore && (
                  <div className="mt-6 p-4 rounded-lg border bg-background/50">
                    <div className="flex items-center justify-center gap-2 text-lg font-semibold">
                      <Award className="h-5 w-5 text-accent" />
                      Current Score (MCQ): {mcqScore.autoScore}/{mcqScore.totalMcq} ({mcqScore.percent.toFixed(1)}%)
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Final percentage will update after manual grading of open-ended questions.
                    </p>
                  </div>
                )}
              </div>

              {/* Next Steps */}
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground mb-6">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>Results in 24-48 hours</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    <span>Check with instructor</span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-muted-foreground">
                    You have completed the assessment. Only one attempt is allowed per student.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              If you have any questions about your submission, please contact your instructor or visit the student support center.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionSuccess;