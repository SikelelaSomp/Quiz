import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import EduQuizLogo from "@/components/EduQuizLogo";
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  User, 
  Award,
  Save,
  Eye
} from "lucide-react";
import { quizQuestions, isMcq } from "@/lib/quizConfig";

// Using shared quiz configuration from quizConfig

interface Submission {
  id: number;
  studentData: {
    fullName: string;
    studentNumber: string;
    faculty: string;
  };
  answers: Record<number, string>;
  totalPoints?: number;
  maxPoints?: number;
  autoScore?: number;
  totalMcq?: number;
  submittedAt: string;
  finalScore?: number;
  manualScores?: Record<number, number>;
}

const StudentDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [manualScores, setManualScores] = useState<Record<number, number>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Check admin auth
    const isAuth = localStorage.getItem("adminAuth");
    if (!isAuth) {
      navigate("/admin/login");
      return;
    }

    // Load specific submission
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const foundSubmission = submissions.find((s: Submission) => s.id.toString() === id);
    
    if (!foundSubmission) {
      navigate("/admin/submissions");
      return;
    }

    setSubmission(foundSubmission);
    setManualScores(foundSubmission.manualScores || {});
  }, [id, navigate]);

  const handleManualScoreChange = (questionId: number, score: string) => {
    const numScore = parseFloat(score) || 0;
    setManualScores({ ...manualScores, [questionId]: numScore });
  };

  const calculateFinalScore = () => {
    if (!submission) return 0;
    
    // Use stored autoScore if available, else compute using optionPoints
    let autoPoints = submission.autoScore ?? 0;
    if (submission.autoScore === undefined) {
      quizQuestions.forEach((question) => {
        if (isMcq(question)) {
          const answerIndex = parseInt(submission.answers[question.id]);
          if (!Number.isNaN(answerIndex) && question.optionPoints[answerIndex] !== undefined) {
            autoPoints += question.optionPoints[answerIndex];
          }
        }
      });
    }
    
    // Add manual scores for open-ended questions
    const openEndedScores = Object.values(manualScores).reduce((sum, score) => sum + score, 0);
    
    // Calculate total possible points
    const totalPossible = quizQuestions.reduce((sum, q) => sum + q.maxPoints, 0);
    const totalEarned = autoPoints + openEndedScores;
    
    return (totalEarned / totalPossible) * 100;
  };

  const handleSaveGrades = async () => {
    if (!submission) return;
    
    setIsSaving(true);
    
    const finalScore = calculateFinalScore();
    const updatedSubmission = {
      ...submission,
      manualScores,
      finalScore,
      status: "graded"
    };

    // Update in localStorage
    const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const updatedSubmissions = submissions.map((s: Submission) => 
      s.id === submission.id ? updatedSubmission : s
    );
    localStorage.setItem("submissions", JSON.stringify(updatedSubmissions));

    toast({
      title: "Grades Saved",
      description: `Final score: ${finalScore.toFixed(1)}% has been saved successfully.`,
    });
    
    setSubmission(updatedSubmission);
    setIsSaving(false);
  };

  if (!submission) {
    return <div>Loading...</div>;
  }

  const openEndedQuestions = quizQuestions.filter(q => q.type === "open");
  const mcqQuestions = quizQuestions.filter(q => q.type === "mcq");

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-accent-light">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/admin/submissions")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Submissions
            </Button>
            <EduQuizLogo size="sm" />
          </div>
          <Button
            onClick={handleSaveGrades}
            disabled={isSaving}
            className="btn-success flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Saving..." : "Save Grades"}
          </Button>
        </div>

        {/* Student Info Header */}
        <Card className="edu-card mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-primary rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-2xl font-heading font-bold text-foreground">
                    {submission.studentData.fullName}
                  </h1>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <span>{submission.studentData.studentNumber}</span>
                    <span>•</span>
                    <span>{submission.studentData.faculty}</span>
                    <span>•</span>
                    <span>Submitted: {new Date(submission.submittedAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="h-5 w-5 text-accent" />
                  <span className="text-2xl font-bold text-accent">
                    {submission.finalScore ? `${submission.finalScore.toFixed(1)}%` : "Pending"}
                  </span>
                </div>
                <Badge className={submission.finalScore ? "status-graded" : "status-pending"}>
                  {submission.finalScore ? "Graded" : "Pending Review"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* MCQ Results */}
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-success" />
                Multiple Choice Questions (Auto-Graded)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mcqQuestions.map((question: any) => {
                const studentAnswer = parseInt(submission.answers[question.id]);
                const pointsEarned = !Number.isNaN(studentAnswer) && question.optionPoints?.[studentAnswer] !== undefined
                  ? question.optionPoints[studentAnswer]
                  : 0;
                
                return (
                  <div key={question.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-medium text-foreground">{question.question}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {pointsEarned}/{question.maxPoints} pts
                        </span>
                        {pointsEarned === question.maxPoints ? (
                          <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="font-medium text-primary mb-2">
                        Student selected: {question.options?.[studentAnswer] || "No answer"}
                      </div>
                      <div className="text-muted-foreground">
                        Points awarded for selection: {pointsEarned}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <span className="font-medium">
                  MCQ Points: {mcqQuestions.reduce((sum, q: any) => {
                    const studentAnswer = parseInt(submission.answers[q.id]);
                    const pts = !Number.isNaN(studentAnswer) && q.optionPoints?.[studentAnswer] !== undefined ? q.optionPoints[studentAnswer] : 0;
                    return sum + pts;
                  }, 0)}/{mcqQuestions.reduce((sum, q: any) => sum + q.maxPoints, 0)} points
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Open-Ended Questions */}
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                Open-Ended Questions (Manual Grading)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {openEndedQuestions.map((question) => (
                <div key={question.id} className="space-y-4">
                  <div>
                    <h4 className="font-medium text-foreground mb-2">{question.question}</h4>
                    <div className="p-4 bg-muted/50 rounded-lg border">
                      <p className="text-sm text-foreground whitespace-pre-wrap">
                        {submission.answers[question.id] || "No answer provided"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Label htmlFor={`score-${question.id}`} className="text-sm font-medium">
                      Score (out of {question.maxPoints}):
                    </Label>
                    <Input
                      id={`score-${question.id}`}
                      type="number"
                      min="0"
                      max={question.maxPoints}
                      step="0.5"
                      value={manualScores[question.id] || ""}
                      onChange={(e) => handleManualScoreChange(question.id, e.target.value)}
                      className="w-24"
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
              
              {openEndedQuestions.length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  No open-ended questions in this quiz.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Final Score Summary */}
        <Card className="edu-card mt-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-heading font-semibold mb-2">Final Grade Summary</h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>MCQ Points: {mcqQuestions.reduce((sum, q) => {
                    const studentAnswer = parseInt(submission.answers[q.id]);
                    return sum + (studentAnswer === q.correctAnswer ? q.maxPoints : 0);
                  }, 0)}/{mcqQuestions.reduce((sum, q) => sum + q.maxPoints, 0)}</p>
                  <p>Open-ended Points: {Object.values(manualScores).reduce((sum, score) => sum + score, 0).toFixed(1)}/{openEndedQuestions.reduce((sum, q) => sum + q.maxPoints, 0)}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-accent mb-2">
                  {calculateFinalScore().toFixed(1)}%
                </div>
                <p className="text-sm text-muted-foreground">
                  {calculateFinalScore() >= 70 ? "Pass" : "Needs Review"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StudentDetails;