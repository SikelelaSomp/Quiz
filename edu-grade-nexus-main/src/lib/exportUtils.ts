// Utility functions for exporting data to CSV/Excel
import { quizQuestions, isMcq } from "@/lib/quizConfig";

interface SubmissionData {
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
  manualScores?: Record<number, number>;
}

// Calculate total possible points for all questions
const getTotalPossiblePoints = () => {
  return quizQuestions.reduce((sum, question) => sum + question.maxPoints, 0);
};

// Calculate total percentage for a submission
const calculateTotalPercentage = (submission: SubmissionData): number => {
  const totalPossible = getTotalPossiblePoints();
  
  // Use finalScore if available (already calculated percentage)
  if (submission.finalScore !== undefined) {
    return submission.finalScore;
  }
  
  // Calculate from autoScore + manual scores
  let totalEarned = submission.autoScore || 0;
  
  // Add manual scores for open-ended questions
  if (submission.manualScores) {
    const openEndedQuestions = quizQuestions.filter(q => q.type === "open");
    const manualPoints = openEndedQuestions.reduce((sum, q) => {
      return sum + (submission.manualScores?.[q.id] || 0);
    }, 0);
    totalEarned += manualPoints;
  }
  
  return (totalEarned / totalPossible) * 100;
};

export const exportToCSV = (submissions: SubmissionData[]) => {
  // Create headers
  const headers = [
    "Student Name",
    "Student Number", 
    "Faculty",
    "Submission Date",
    "MCQ Score",
    "Total Percentage (%)",
    "Status",
    ...quizQuestions.map((q, index) => `Q${index + 1}: ${q.question.substring(0, 50)}...`)
  ];

  // Create rows
  const rows = submissions.map(submission => {
    const answers = quizQuestions.map(question => {
      const answer = submission.answers[question.id];
      if (isMcq(question) && question.options && answer !== undefined) {
        const optionIndex = parseInt(answer);
        return question.options[optionIndex] || "No answer";
      }
      return answer || "No answer";
    });

    const totalPercentage = calculateTotalPercentage(submission);
    const status = submission.finalScore !== undefined ? "Graded" : "Pending";

    return [
      submission.studentData.fullName,
      submission.studentData.studentNumber,
      submission.studentData.faculty,
      new Date(submission.submittedAt).toLocaleDateString(),
      `${submission.autoScore}/${submission.totalMcq}`,
      `${totalPercentage.toFixed(1)}%`,
      status,
      ...answers
    ];
  });

  // Convert to CSV string
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(","))
    .join("\n");

  // Download file
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `quiz_results_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToExcel = (submissions: SubmissionData[]) => {
  // For now, we'll export as CSV since we don't have xlsx library
  // In a real implementation, you would use a library like xlsx
  exportToCSV(submissions);
};