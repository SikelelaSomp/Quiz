import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import EduQuizLogo from "@/components/EduQuizLogo";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { 
  Users, 
  Award, 
  TrendingUp, 
  FileText, 
  LogOut,
  Eye,
  Clock,
  CheckCircle,
  Download,
  Trash2
} from "lucide-react";
import { exportToCSV } from "@/lib/exportUtils";

interface Submission {
  id: number;
  studentData: {
    fullName: string;
    studentNumber: string;
    faculty: string;
  };
  answers: Record<number, string>;
  autoScore: number;
  totalMcq: number;
  submittedAt: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    // Check admin auth
    const isAuth = localStorage.getItem("adminAuth");
    if (!isAuth) {
      navigate("/admin/login");
      return;
    }

    // Load submissions
    const storedSubmissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    setSubmissions(storedSubmissions);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    navigate("/admin/login");
  };

  const handleClearData = () => {
    localStorage.removeItem("submissions");
    localStorage.removeItem("studentData");
    setSubmissions([]);
    toast({
      title: "Data Cleared",
      description: "All submissions and student data have been cleared. Students can now retake the quiz.",
    });
  };

  // Calculate statistics
  const totalStudents = submissions.length;
  const avgScore = submissions.length > 0 
    ? submissions.reduce((sum, sub) => sum + (sub.autoScore / sub.totalMcq * 100), 0) / submissions.length 
    : 0;
  const completionRate = 100; // All submissions are complete for this demo
  
  // Faculty distribution
  const facultyStats = submissions.reduce((acc, sub) => {
    acc[sub.studentData.faculty] = (acc[sub.studentData.faculty] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const [showAllSubmissions, setShowAllSubmissions] = useState(false);
  
  const recentSubmissions = submissions
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, showAllSubmissions ? submissions.length : 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-accent-light">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <EduQuizLogo size="md" />
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate("/admin/submissions")}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              View All Submissions
            </Button>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="flex items-center gap-2 text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Overview of quiz submissions and student performance
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="edu-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                  <p className="text-3xl font-bold text-primary">{totalStudents}</p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="edu-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Average Score</p>
                  <p className="text-3xl font-bold text-accent">{avgScore.toFixed(1)}%</p>
                </div>
                <Award className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>

          <Card className="edu-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                  <p className="text-3xl font-bold text-success">{completionRate}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Faculty Distribution */}
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Submissions by Faculty
              </CardTitle>
              <CardDescription>
                Distribution of student submissions across faculties
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(facultyStats).map(([faculty, count]) => (
                  <div key={faculty} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{faculty}</span>
                    <span className="text-sm text-muted-foreground">{count} students</span>
                  </div>
                ))}
                {Object.keys(facultyStats).length === 0 && (
                  <p className="text-muted-foreground text-center py-4">
                    No submissions yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Submissions */}
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Recent Submissions
              </CardTitle>
              <CardDescription>
                Latest quiz submissions from students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSubmissions.map((submission) => (
                  <div 
                    key={submission.id}
                    className="flex justify-between items-center p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                    onClick={() => navigate(`/admin/student/${submission.id}`)}
                  >
                    <div>
                      <p className="font-medium">{submission.studentData.fullName}</p>
                      <p className="text-sm text-muted-foreground">
                        {submission.studentData.faculty}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {!showAllSubmissions && submissions.length > 3 && (
                  <Button
                    variant="outline"
                    onClick={() => setShowAllSubmissions(true)}
                    className="w-full"
                  >
                    See More ({submissions.length - 3} more)
                  </Button>
                )}
                {showAllSubmissions && submissions.length > 3 && (
                  <Button
                    variant="outline"
                    onClick={() => setShowAllSubmissions(false)}
                    className="w-full"
                  >
                    Show Less
                  </Button>
                )}
                {recentSubmissions.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">
                    No submissions yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  variant="outline"
                  onClick={() => navigate("/admin/submissions")}
                  className="h-12 justify-start"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Review Submissions
                </Button>
                <Button 
                  variant="outline"
                  className="h-12 justify-start"
                  onClick={() => {
                    if (submissions.length === 0) {
                      return;
                    }
                    exportToCSV(submissions);
                  }}
                  disabled={submissions.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Results (CSV)
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline"
                      className="h-12 justify-start text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      disabled={submissions.length === 0}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear All Data
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete all
                        student submissions and quiz data from the system.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleClearData}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Yes, delete everything
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;