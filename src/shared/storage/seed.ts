import type {
  Application,
  Evaluation,
  Feedback,
  Internship,
  Report,
  Task,
  User,
} from "../types/domain";
import { getArray, setArray, setItem } from "./storage";

export const DEMO_ADMIN_EMAIL = "demo.admin@internhub.com";
export const DEMO_STUDENT_EMAIL = "demo.student@internhub.com";
export const DEMO_PASSWORD = "demo123";

function todayPlus(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function seedIfEmpty(): void {
  const existingUsers = getArray<User>("users");
  if (existingUsers.length > 0) return;

  const admin: User = {
    id: "demo-admin",
    name: "Demo Admin",
    email: DEMO_ADMIN_EMAIL,
    password: DEMO_PASSWORD,
    role: "admin",
  };

  const student: User = {
    id: "demo-student",
    name: "Demo Student",
    email: DEMO_STUDENT_EMAIL,
    password: DEMO_PASSWORD,
    role: "student",
  };

  const internships: Internship[] = [
    {
      id: "internship-1",
      title: "Frontend Intern",
      description: "Build responsive React UI components and screens.",
      skills: "React, TypeScript, Tailwind",
      duration: "3 months",
      stipend: "$500/month",
      deadline: todayPlus(15),
      postedByAdminId: admin.id,
      applicants: [student.id],
    },
    {
      id: "internship-2",
      title: "Backend Intern",
      description: "Work on REST APIs and data processing utilities.",
      skills: "Node.js, Express, SQL",
      duration: "4 months",
      stipend: "$600/month",
      deadline: todayPlus(20),
      postedByAdminId: admin.id,
      applicants: [student.id],
    },
  ];

  const applications: Application[] = [
    {
      id: "application-1",
      internshipId: "internship-1",
      studentId: student.id,
      status: "approved",
    },
    {
      id: "application-2",
      internshipId: "internship-2",
      studentId: student.id,
      status: "pending",
    },
  ];

  const tasks: Task[] = [
    {
      id: "task-1",
      internshipId: "internship-1",
      studentId: student.id,
      title: "Set up project structure",
      description: "Initialize feature folders and shared components.",
      dueDate: todayPlus(5),
      status: "pending",
    },
  ];

  const reports: Report[] = [
    {
      id: "report-1",
      internshipId: "internship-1",
      studentId: student.id,
      week: "1",
      summary: "Set up routing and app shell.",
      challenges: "State sync between local modules.",
      learning: "Better route guard patterns.",
    },
  ];

  const feedbacks: Feedback[] = [
    {
      id: "feedback-1",
      internshipId: "internship-1",
      studentId: student.id,
      rating: "4",
      comment: "Strong progress and good communication.",
    },
  ];

  const evaluations: Evaluation[] = [
    {
      id: "evaluation-1",
      internshipId: "internship-1",
      studentId: student.id,
      score: "88",
      remarks: "Delivered quality work and met deadlines.",
      completionStatus: "completed",
    },
  ];

  setArray("users", [admin, student]);
  setItem("currentUser", null);
  setArray("internships", internships);
  setArray("applications", applications);
  setArray("tasks", tasks);
  setArray("reports", reports);
  setArray("feedbacks", feedbacks);
  setArray("evaluations", evaluations);
}
