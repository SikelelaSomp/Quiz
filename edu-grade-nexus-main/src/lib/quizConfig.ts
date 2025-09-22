// Centralized quiz configuration with per-option point values

export type QuizQuestion =
  | {
      id: number;
      type: "mcq";
      question: string;
      options: string[];
      // Points awarded for each option by index
      optionPoints: number[];
      // Maximum points possible for this question
      maxPoints: number;
    }
  | {
      id: number;
      type: "open";
      question: string;
      maxWords: number;
      maxPoints: number;
    };

export const quizQuestions: QuizQuestion[] = [
  // Section 2: Motivation & Values (Likert scale with partial credit 0-4)
  {
    id: 1,
    type: "mcq",
    question: "I enjoy helping others overcome personal or academic challenges.",
    options: ["Not at all", "Rarely", "Sometimes", "Often", "Always"],
    optionPoints: [0, 1, 2, 3, 4],
    maxPoints: 4,
  },
  {
    id: 2,
    type: "mcq",
    question: "I am patient and empathetic when working with others.",
    options: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
    optionPoints: [0, 1, 2, 3, 4],
    maxPoints: 4,
  },
  {
    id: 3,
    type: "mcq",
    question: "I am dependable and follow through on commitments.",
    options: [
      "Not dependable",
      "Sometimes dependable",
      "Usually dependable",
      "Dependable most of the time",
      "Always dependable",
    ],
    optionPoints: [0, 1, 2, 3, 4],
    maxPoints: 4,
  },
  {
    id: 4,
    type: "mcq",
    question: "I value diversity and respect different perspectives.",
    options: ["Never", "Rarely", "Sometimes", "Often", "Always"],
    optionPoints: [0, 1, 2, 3, 4],
    maxPoints: 4,
  },
  {
    id: 5,
    type: "mcq",
    question: "I am motivated to make a positive impact in my community.",
    options: [
      "Not motivated",
      "Slightly motivated",
      "Moderately motivated",
      "Very motivated",
      "Extremely motivated",
    ],
    optionPoints: [0, 1, 2, 3, 4],
    maxPoints: 4,
  },

  // Section 3: Situational Judgment (best answer earns full points)
  {
    id: 6,
    type: "mcq",
    question:
      "Scenario: A mentee stops attending sessions and doesn't respond to messages. What do you do?",
    options: [
      "Report them immediately to a supervisor",
      "Reach out with a supportive message and offer to talk",
      "Ignore the situation and wait for them to return",
      "Remove them from your mentee list",
    ],
    optionPoints: [0, 5, 0, 0],
    maxPoints: 5,
  },
  {
    id: 7,
    type: "mcq",
    question:
      "Scenario: A mentee shares a personal issue that you're not trained to handle. What's your response?",
    options: [
      "Give them advice based on your own experience",
      "Listen supportively and refer them to appropriate resources",
      "Change the subject to avoid discomfort",
      "Tell them you can't help with personal issues",
    ],
    optionPoints: [0, 5, 0, 0],
    maxPoints: 5,
  },

  // Section 4: Communication Skills (Open-ended - manual grading)
  {
    id: 8,
    type: "open",
    question: "How would you support a mentee who is struggling academically?",
    maxWords: 150,
    maxPoints: 5,
  },
  {
    id: 9,
    type: "open",
    question: "Describe a time you helped someone through a difficult situation.",
    maxWords: 200,
    maxPoints: 5,
  },
  {
    id: 10,
    type: "open",
    question: "What strategies would you use to build trust with a mentee?",
    maxWords: 150,
    maxPoints: 5,
  },

  // Section 5: Availability & Commitment (binary correctness as before)
  {
    id: 11,
    type: "mcq",
    question: "How many hours per week can you commit to mentoring?",
    options: ["Less than 2 hours", "2–4 hours", "5–7 hours", "More than 7 hours"],
    optionPoints: [0, 0, 3, 0], // only the correct option yields full points
    maxPoints: 3,
  },
  {
    id: 12,
    type: "mcq",
    question: "Are you available for training and regular check-ins?",
    options: ["No, not available", "Available occasionally", "Available most times", "Always available"],
    optionPoints: [0, 0, 0, 2], // only the correct option yields full points
    maxPoints: 2,
  },
];

export const isMcq = (q: QuizQuestion): q is Extract<QuizQuestion, { type: "mcq" }> => q.type === "mcq";

export const totalPossibleMcqPoints = quizQuestions
  .filter(isMcq)
  .reduce((sum, q) => sum + q.maxPoints, 0);


