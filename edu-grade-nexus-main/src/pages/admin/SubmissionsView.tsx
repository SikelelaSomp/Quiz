import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import EduQuizLogo from "@/components/EduQuizLogo";
import { 
  Search, 
  Filter, 
  Eye, 
  ArrowLeft,
  CheckCircle,
  Clock,
  Award,
  Download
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
  finalScore?: number;
  status: "pending" | "graded";
}

const SubmissionsView = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState<Submission[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [facultyFilter, setFacultyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    // Check admin auth
    const isAuth = localStorage.getItem("adminAuth");
    if (!isAuth) {
      navigate("/admin/login");
      return;
    }

    // Load submissions
    const storedSubmissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    const submissionsWithStatus = storedSubmissions.map((sub: any) => ({
      ...sub,
      status: sub.finalScore !== undefined ? "graded" : "pending"
    }));
    setSubmissions(submissionsWithStatus);
    setFilteredSubmissions(submissionsWithStatus);
  }, [navigate]);

  useEffect(() => {
    // Apply filters
    let filtered = submissions.filter(submission => {
      const matchesSearch = 
        submission.studentData.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.studentData.studentNumber.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFaculty = facultyFilter === "all" || submission.studentData.faculty === facultyFilter;
      const matchesStatus = statusFilter === "all" || submission.status === statusFilter;

      return matchesSearch && matchesFaculty && matchesStatus;
    });

    setFilteredSubmissions(filtered);
  }, [submissions, searchTerm, facultyFilter, statusFilter]);

  const faculties = Array.from(new Set(submissions.map(s => s.studentData.faculty)));

  const getStatusBadge = (submission: Submission) => {
    if (submission.status === "graded") {
      return <Badge className="status-graded">Graded</Badge>;
    }
    return <Badge className="status-pending">Pending</Badge>;
  };

  const getScoreDisplay = (submission: Submission) => {
    if (submission.finalScore !== undefined) {
      return `${submission.finalScore}%`;
    }
    return `${submission.autoScore}/${submission.totalMcq} (MCQ only)`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-accent-light">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
            <EduQuizLogo size="sm" />
          </div>
          <Button
            variant="outline"
            onClick={() => exportToCSV(submissions)}
            disabled={submissions.length === 0}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
            Student Submissions
          </h1>
          <p className="text-muted-foreground">
            Review and grade student quiz submissions
          </p>
        </div>

        {/* Filters */}
        <Card className="edu-card mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-primary" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={facultyFilter} onValueChange={setFacultyFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by faculty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Faculties</SelectItem>
                  {faculties.map(faculty => (
                    <SelectItem key={faculty} value={faculty}>
                      {faculty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="graded">Graded</SelectItem>
                </SelectContent>
              </Select>

              <div className="text-sm text-muted-foreground flex items-center">
                {filteredSubmissions.length} of {submissions.length} submissions
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submissions Table */}
        <Card className="edu-card">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-medium">Student</th>
                    <th className="text-left p-4 font-medium">Student Number</th>
                    <th className="text-left p-4 font-medium">Faculty</th>
                    <th className="text-left p-4 font-medium">Score</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Submitted</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubmissions.map((submission) => (
                    <tr 
                      key={submission.id}
                      className="border-b hover:bg-muted/20 cursor-pointer"
                      onClick={() => navigate(`/admin/student/${submission.id}`)}
                    >
                      <td className="p-4">
                        <div className="font-medium">{submission.studentData.fullName}</div>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {submission.studentData.studentNumber}
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {submission.studentData.faculty}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4 text-accent" />
                          {getScoreDisplay(submission)}
                        </div>
                      </td>
                      <td className="p-4">
                        {getStatusBadge(submission)}
                      </td>
                      <td className="p-4 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex items-center gap-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/admin/student/${submission.id}`);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                          Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredSubmissions.length === 0 && (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-foreground mb-2">No submissions found</h3>
                  <p className="text-muted-foreground">
                    {submissions.length === 0 
                      ? "No students have submitted quizzes yet."
                      : "Try adjusting your filters to see more results."
                    }
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SubmissionsView;