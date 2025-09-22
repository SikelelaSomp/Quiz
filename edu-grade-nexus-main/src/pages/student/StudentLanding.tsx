import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import EduQuizLogo from "@/components/EduQuizLogo";
import { GraduationCap, Users, Clock } from "lucide-react";

const StudentLanding = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    studentNumber: "",
    faculty: ""
  });

  const faculties = [
    "Education",
    "Natural and Applied Science (NAS)",
    "Humanities",
    "Economic and Management Science (EMS)"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.studentNumber || !formData.faculty) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields to continue.",
        variant: "destructive"
      });
      return;
    }

    // Check if student has already taken the quiz (DISABLED FOR TESTING)
    // const existingSubmissions = JSON.parse(localStorage.getItem("submissions") || "[]");
    // const hasAlreadyTaken = existingSubmissions.some((submission: any) => 
    //   submission.studentData.studentNumber === formData.studentNumber
    // );

    // if (hasAlreadyTaken) {
    //   toast({
    //     title: "Quiz Already Completed",
    //     description: "You have already taken this quiz. Only one attempt is allowed.",
    //     variant: "destructive"
    //   });
    //   return;
    // }

    // Store student data for the quiz
    localStorage.setItem("studentData", JSON.stringify(formData));
    navigate("/quiz");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-accent-light">
      <div className="container mx-auto px-2 md:px-4 py-4 md:py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <EduQuizLogo size="lg" />
          <div className="mt-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-heading font-semibold text-foreground mb-2">
              Welcome to Your Assessment
            </h2>
            <p className="text-muted-foreground">
              Please enter your details below to begin your quiz. Make sure all information is accurate.
            </p>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="max-w-md mx-auto mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Step 1 of 2</span>
            <span className="text-sm text-muted-foreground">Student Information</span>
          </div>
          <Progress value={50} className="h-2" />
        </div>

        {/* Main Form Card */}
        <div className="max-w-md mx-auto">
          <Card className="edu-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Student Details
              </CardTitle>
              <CardDescription>
                Enter your information to access the quiz
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="studentNumber">Student Number *</Label>
                  <Input
                    id="studentNumber"
                    type="text"
                    placeholder="Enter your student number"
                    value={formData.studentNumber}
                    onChange={(e) => setFormData({...formData, studentNumber: e.target.value})}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="faculty">Faculty *</Label>
                  <Select value={formData.faculty} onValueChange={(value) => setFormData({...formData, faculty: value})}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select your faculty" />
                    </SelectTrigger>
                    <SelectContent>
                      {faculties.map((faculty) => (
                        <SelectItem key={faculty} value={faculty}>
                          {faculty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 btn-hero font-semibold"
                  size="lg"
                >
                  Start Quiz
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Quiz Info Cards */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <Card className="edu-card text-center">
              <CardContent className="pt-4">
                <Clock className="h-8 w-8 text-accent mx-auto mb-2" />
                <p className="text-sm font-medium">45 Minutes</p>
                <p className="text-xs text-muted-foreground">Time Limit</p>
              </CardContent>
            </Card>
            <Card className="edu-card text-center">
              <CardContent className="pt-4">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">10 Questions</p>
                <p className="text-xs text-muted-foreground">Mixed Format</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Access Buttons */}
          <div className="text-center mt-8 space-y-4">
            <div className="space-y-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  // Bypass registration - create dummy student data
                  const dummyData = {
                    fullName: "Test Student",
                    studentNumber: `TEST${Date.now()}`,
                    faculty: "Education"
                  };
                  localStorage.setItem("studentData", JSON.stringify(dummyData));
                  navigate("/quiz");
                }}
                className="text-primary hover:text-primary-foreground"
              >
                Quick Access (Skip Registration)
              </Button>
            </div>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate("/quiz/direct")}
                className="text-accent hover:text-accent-foreground"
              >
                Direct Quiz Access (No Checks)
              </Button>
            </div>
            <div className="space-y-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  // Clear all data to allow retaking
                  localStorage.removeItem("submissions");
                  localStorage.removeItem("studentData");
                  toast({
                    title: "Data Cleared",
                    description: "You can now retake the quiz with any student number.",
                  });
                }}
                className="text-muted-foreground hover:text-primary"
              >
                Clear Data & Retake
              </Button>
            </div>
            <div className="space-y-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate("/admin/login")}
                className="text-muted-foreground hover:text-primary"
              >
                Admin Access
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLanding;