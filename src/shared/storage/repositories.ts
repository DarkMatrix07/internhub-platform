import type {
  Application,
  CompletionStatus,
  Dataset,
  Evaluation,
  Feedback,
  Internship,
  Report,
  Task,
  User,
} from "../types/domain";
import { clearAll, exportDataset, getArray, getItem, importDataset, setArray, setItem } from "./storage";
import { seedIfEmpty } from "./seed";

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const usersRepo = {
  list(): User[] {
    return getArray<User>("users");
  },
  getCurrentUser(): User | null {
    return getItem<User>("currentUser");
  },
  setCurrentUser(user: User | null): void {
    setItem("currentUser", user);
  },
  register(input: Pick<User, "name" | "email" | "password" | "role">): { ok: boolean; error?: string } {
    const users = getArray<User>("users");
    const exists = users.some((u) => u.email.toLowerCase() === input.email.toLowerCase());
    if (exists) return { ok: false, error: "Email already registered." };

    const newUser: User = { id: makeId(), ...input };
    setArray("users", [...users, newUser]);
    return { ok: true };
  },
  login(email: string, password: string): { ok: boolean; error?: string; user?: User } {
    const users = getArray<User>("users");
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!found) return { ok: false, error: "Invalid credentials." };
    setItem("currentUser", found);
    return { ok: true, user: found };
  },
  logout(): void {
    setItem("currentUser", null);
  },
};

export const internshipsRepo = {
  list(): Internship[] {
    return getArray<Internship>("internships");
  },
  listByAdmin(adminId: string): Internship[] {
    return this.list().filter((i) => i.postedByAdminId === adminId);
  },
  create(input: Omit<Internship, "id" | "applicants">): Internship {
    const internships = this.list();
    const created: Internship = { ...input, id: makeId(), applicants: [] };
    setArray("internships", [...internships, created]);
    return created;
  },
  remove(internshipId: string): void {
    setArray(
      "internships",
      this.list().filter((i) => i.id !== internshipId),
    );
    setArray(
      "applications",
      applicationsRepo.list().filter((a) => a.internshipId !== internshipId),
    );
    setArray(
      "tasks",
      tasksRepo.list().filter((t) => t.internshipId !== internshipId),
    );
    setArray(
      "reports",
      reportsRepo.list().filter((r) => r.internshipId !== internshipId),
    );
    setArray(
      "feedbacks",
      feedbackRepo.list().filter((f) => f.internshipId !== internshipId),
    );
    setArray(
      "evaluations",
      evaluationsRepo.list().filter((e) => e.internshipId !== internshipId),
    );
  },
};

export const applicationsRepo = {
  list(): Application[] {
    return getArray<Application>("applications");
  },
  listForStudent(studentId: string): Application[] {
    return this.list().filter((a) => a.studentId === studentId);
  },
  listForInternship(internshipId: string): Application[] {
    return this.list().filter((a) => a.internshipId === internshipId);
  },
  apply(internshipId: string, studentId: string): { ok: boolean; error?: string } {
    const apps = this.list();
    const alreadyApplied = apps.some(
      (app) => app.internshipId === internshipId && app.studentId === studentId,
    );
    if (alreadyApplied) return { ok: false, error: "You already applied for this internship." };

    const app: Application = {
      id: makeId(),
      internshipId,
      studentId,
      status: "pending",
    };
    setArray("applications", [...apps, app]);

    const internships = internshipsRepo.list().map((i) =>
      i.id === internshipId
        ? {
            ...i,
            applicants: i.applicants.includes(studentId)
              ? i.applicants
              : [...i.applicants, studentId],
          }
        : i,
    );
    setArray("internships", internships);
    return { ok: true };
  },
  updateStatus(applicationId: string, status: Application["status"]): void {
    const apps = this.list().map((app) =>
      app.id === applicationId
        ? {
            ...app,
            status,
          }
        : app,
    );
    setArray("applications", apps);
  },
  listApprovedForInternship(internshipId: string): Application[] {
    return this.list().filter(
      (app) => app.internshipId === internshipId && app.status === "approved",
    );
  },
};

export const tasksRepo = {
  list(): Task[] {
    return getArray<Task>("tasks");
  },
  listForStudent(studentId: string): Task[] {
    return this.list().filter((t) => t.studentId === studentId);
  },
  listForInternships(internshipIds: string[]): Task[] {
    return this.list().filter((t) => internshipIds.includes(t.internshipId));
  },
  assignToApprovedStudents(
    internshipId: string,
    payload: Pick<Task, "title" | "description" | "dueDate">,
  ): { ok: boolean; error?: string; createdCount?: number } {
    const approvedApps = applicationsRepo.listApprovedForInternship(internshipId);
    if (approvedApps.length === 0) {
      return { ok: false, error: "No approved students for this internship." };
    }

    const tasks = this.list();
    const newTasks: Task[] = approvedApps.map((app) => ({
      id: makeId(),
      internshipId,
      studentId: app.studentId,
      title: payload.title,
      description: payload.description,
      dueDate: payload.dueDate,
      status: "pending",
    }));

    setArray("tasks", [...tasks, ...newTasks]);
    return { ok: true, createdCount: newTasks.length };
  },
  remove(taskId: string): void {
    setArray(
      "tasks",
      this.list().filter((t) => t.id !== taskId),
    );
  },
  markCompleted(taskId: string, studentId: string): { ok: boolean; error?: string } {
    const tasks = this.list();
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return { ok: false, error: "Task not found." };
    if (target.studentId !== studentId) return { ok: false, error: "Unauthorized task update." };

    setArray(
      "tasks",
      tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: "completed",
            }
          : task,
      ),
    );

    return { ok: true };
  },
};

export const reportsRepo = {
  list(): Report[] {
    return getArray<Report>("reports");
  },
  listForStudent(studentId: string): Report[] {
    return this.list().filter((r) => r.studentId === studentId);
  },
  listForAdmin(adminId: string): Report[] {
    const internIds = internshipsRepo.listByAdmin(adminId).map((i) => i.id);
    return this.list().filter((r) => internIds.includes(r.internshipId));
  },
  create(payload: Omit<Report, "id">): Report {
    const reports = this.list();
    const report: Report = { id: makeId(), ...payload };
    setArray("reports", [...reports, report]);
    return report;
  },
};

export const feedbackRepo = {
  list(): Feedback[] {
    return getArray<Feedback>("feedbacks");
  },
  listForStudent(studentId: string): Feedback[] {
    return this.list().filter((f) => f.studentId === studentId);
  },
  upsert(payload: Omit<Feedback, "id">): void {
    const feedbacks = this.list();
    const existing = feedbacks.find(
      (f) => f.studentId === payload.studentId && f.internshipId === payload.internshipId,
    );

    if (existing) {
      setArray(
        "feedbacks",
        feedbacks.map((f) =>
          f.id === existing.id
            ? {
                ...f,
                rating: payload.rating,
                comment: payload.comment,
              }
            : f,
        ),
      );
      return;
    }

    setArray("feedbacks", [...feedbacks, { id: makeId(), ...payload }]);
  },
  get(studentId: string, internshipId: string): Feedback | undefined {
    return this.list().find((f) => f.studentId === studentId && f.internshipId === internshipId);
  },
};

export const evaluationsRepo = {
  list(): Evaluation[] {
    return getArray<Evaluation>("evaluations");
  },
  listForStudent(studentId: string): Evaluation[] {
    return this.list().filter((e) => e.studentId === studentId);
  },
  upsert(payload: Omit<Evaluation, "id">): { ok: boolean; error?: string } {
    const scoreValue = Number(payload.score);
    if (Number.isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
      return { ok: false, error: "Score must be between 0 and 100." };
    }

    const completion: CompletionStatus = payload.completionStatus;
    const evaluations = this.list();
    const existing = evaluations.find(
      (e) => e.studentId === payload.studentId && e.internshipId === payload.internshipId,
    );

    if (existing) {
      setArray(
        "evaluations",
        evaluations.map((e) =>
          e.id === existing.id
            ? {
                ...e,
                score: payload.score,
                remarks: payload.remarks,
                completionStatus: completion,
              }
            : e,
        ),
      );
      return { ok: true };
    }

    setArray("evaluations", [...evaluations, { id: makeId(), ...payload }]);
    return { ok: true };
  },
  get(studentId: string, internshipId: string): Evaluation | undefined {
    return this.list().find((e) => e.studentId === studentId && e.internshipId === internshipId);
  },
};

export const dataToolsRepo = {
  exportAll(): Dataset {
    return exportDataset();
  },
  importAll(payload: unknown): { ok: boolean; error?: string } {
    return importDataset(payload);
  },
  resetAll(): void {
    clearAll();
    seedIfEmpty();
  },
};
