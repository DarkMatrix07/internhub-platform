export type Role = "admin" | "student";

export type Status = "pending" | "approved" | "rejected" | "completed";

export type CompletionStatus = "completed" | "incomplete";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface Internship {
  id: string;
  title: string;
  description: string;
  skills: string;
  duration: string;
  stipend: string;
  deadline: string;
  postedByAdminId: string;
  applicants: string[];
}

export interface Application {
  id: string;
  internshipId: string;
  studentId: string;
  status: Exclude<Status, "completed">;
}

export interface Task {
  id: string;
  internshipId: string;
  studentId: string;
  title: string;
  description: string;
  dueDate: string;
  status: "pending" | "completed";
}

export interface Report {
  id: string;
  internshipId: string;
  studentId: string;
  week: string;
  summary: string;
  challenges: string;
  learning: string;
}

export interface Feedback {
  id: string;
  internshipId: string;
  studentId: string;
  rating: string;
  comment: string;
}

export interface Evaluation {
  id: string;
  internshipId: string;
  studentId: string;
  score: string;
  remarks: string;
  completionStatus: CompletionStatus;
}

export interface Dataset {
  users: User[];
  currentUser: User | null;
  internships: Internship[];
  applications: Application[];
  tasks: Task[];
  reports: Report[];
  feedbacks: Feedback[];
  evaluations: Evaluation[];
}
