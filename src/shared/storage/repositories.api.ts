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

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:8080/api/v1";

interface SyncResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

function requestSync<T>(method: string, path: string, body?: unknown): SyncResult<T> {
  const xhr = new XMLHttpRequest();
  xhr.open(method, `${API_BASE}${path}`, false);
  xhr.withCredentials = true;
  if (body !== undefined) {
    xhr.setRequestHeader("Content-Type", "application/json");
  }

  try {
    xhr.send(body ? JSON.stringify(body) : null);
    const text = xhr.responseText || "";
    const payload = text ? (JSON.parse(text) as T | { error?: string }) : null;
    const ok = xhr.status >= 200 && xhr.status < 300;
    return {
      ok,
      status: xhr.status,
      data: ok ? (payload as T) : null,
      error: ok ? undefined : (payload as { error?: string } | null)?.error ?? `Request failed (${xhr.status})`,
    };
  } catch {
    return { ok: false, status: 0, data: null, error: "Network error" };
  }
}

const mapInternship = (i: Record<string, unknown>): Internship => ({
  id: String(i.id),
  title: String(i.title),
  description: String(i.description),
  skills: String(i.skills),
  duration: String(i.duration),
  stipend: String(i.stipend),
  deadline: String(i.deadline),
  postedByAdminId: String(i.postedByAdminId ?? i.posted_by_admin_id ?? ""),
  applicants: Array.isArray(i.applicants) ? i.applicants.map(String) : [],
});

const mapApplication = (a: Record<string, unknown>): Application => ({
  id: String(a.id),
  internshipId: String(a.internshipId ?? a.internship_id),
  studentId: String(a.studentId ?? a.student_id),
  status: String(a.status) as Application["status"],
});

const mapTask = (t: Record<string, unknown>): Task => ({
  id: String(t.id),
  internshipId: String(t.internshipId ?? t.internship_id),
  studentId: String(t.studentId ?? t.student_id),
  title: String(t.title),
  description: String(t.description),
  dueDate: String(t.dueDate ?? t.due_date),
  status: String(t.status) as Task["status"],
});

const mapReport = (r: Record<string, unknown>): Report => ({
  id: String(r.id),
  internshipId: String(r.internshipId ?? r.internship_id),
  studentId: String(r.studentId ?? r.student_id),
  week: String(r.week),
  summary: String(r.summary),
  challenges: String(r.challenges),
  learning: String(r.learning),
});

const mapFeedback = (f: Record<string, unknown>): Feedback => ({
  id: String(f.id),
  internshipId: String(f.internshipId ?? f.internship_id),
  studentId: String(f.studentId ?? f.student_id),
  rating: String(f.rating),
  comment: String(f.comment),
});

const mapEvaluation = (e: Record<string, unknown>): Evaluation => ({
  id: String(e.id),
  internshipId: String(e.internshipId ?? e.internship_id),
  studentId: String(e.studentId ?? e.student_id),
  score: String(e.score),
  remarks: String(e.remarks),
  completionStatus: String(e.completionStatus ?? e.completion_status) as CompletionStatus,
});

const mapUser = (u: Record<string, unknown>): User => ({
  id: String(u.id),
  name: String(u.name),
  email: String(u.email),
  password: "",
  role: String(u.role) as User["role"],
});

function getCurrentUserViaApi(): User | null {
  const me = requestSync<Record<string, unknown>>("GET", "/auth/me");
  if (me.ok && me.data) {
    return mapUser(me.data);
  }

  const refreshed = requestSync<{ user: Record<string, unknown> }>("POST", "/auth/refresh");
  if (refreshed.ok && refreshed.data) {
    return mapUser(refreshed.data.user);
  }

  return null;
}

export const usersRepo = {
  list(): User[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/users");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapUser);
  },
  getCurrentUser(): User | null {
    return getCurrentUserViaApi();
  },
  register(input: Pick<User, "name" | "email" | "password" | "role">): { ok: boolean; error?: string; devOtp?: string } {
    const res = requestSync<{ devOtp?: string }>("POST", "/auth/register/request-otp", input);
    if (!res.ok) return { ok: false, error: res.error };
    return { ok: true, devOtp: res.data?.devOtp };
  },
  verifyOtp(email: string, otp: string): { ok: boolean; error?: string; user?: User } {
    const res = requestSync<{ user: Record<string, unknown> }>("POST", "/auth/register/verify-otp", { email, otp });
    if (!res.ok || !res.data) return { ok: false, error: res.error };
    return { ok: true, user: mapUser(res.data.user) };
  },
  login(email: string, password: string): { ok: boolean; error?: string; user?: User } {
    const res = requestSync<{ user: Record<string, unknown> }>("POST", "/auth/login", { email, password });
    if (!res.ok || !res.data) return { ok: false, error: res.error };
    return { ok: true, user: mapUser(res.data.user) };
  },
  logout(): void {
    requestSync("POST", "/auth/logout");
  },
};

export const internshipsRepo = {
  list(): Internship[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/internships");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapInternship);
  },
  listByAdmin(adminId: string): Internship[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/internships/admin/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapInternship).filter((internship) => internship.postedByAdminId === adminId);
  },
  create(input: Omit<Internship, "id" | "applicants">): Internship {
    const res = requestSync<Record<string, unknown>>("POST", "/internships/admin", {
      title: input.title,
      description: input.description,
      skills: input.skills,
      duration: input.duration,
      stipend: input.stipend,
      deadline: input.deadline,
    });
    if (!res.ok || !res.data) {
      throw new Error(res.error ?? "Failed to create internship");
    }
    return mapInternship(res.data);
  },
  remove(internshipId: string): void {
    requestSync("DELETE", `/internships/admin/${internshipId}`);
  },
};

export const applicationsRepo = {
  list(): Application[] {
    const me = usersRepo.getCurrentUser();
    if (!me) return [];
    if (me.role === "student") {
      return this.listForStudent(me.id);
    }
    const internships = internshipsRepo.listByAdmin(me.id);
    return internships.flatMap((internship) => this.listForInternship(internship.id));
  },
  listForStudent(studentId: string): Application[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/applications/student/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapApplication).filter((application) => application.studentId === studentId);
  },
  listForInternship(internshipId: string): Application[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", `/applications/internship/${internshipId}`);
    if (!res.ok || !res.data) return [];
    return res.data.map(mapApplication);
  },
  apply(internshipId: string, studentId: string): { ok: boolean; error?: string } {
    const res = requestSync("POST", "/applications/student/apply", { internshipId, studentId });
    if (!res.ok) return { ok: false, error: res.error };
    return { ok: true };
  },
  updateStatus(applicationId: string, status: Application["status"]): void {
    requestSync("PATCH", `/applications/admin/${applicationId}/status`, { status });
  },
  listApprovedForInternship(internshipId: string): Application[] {
    return this.listForInternship(internshipId).filter((application) => application.status === "approved");
  },
};

export const tasksRepo = {
  list(): Task[] {
    const me = usersRepo.getCurrentUser();
    if (!me) return [];
    if (me.role === "student") {
      return this.listForStudent(me.id);
    }
    return this.listForInternships(internshipsRepo.listByAdmin(me.id).map((internship) => internship.id));
  },
  listForStudent(studentId: string): Task[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/tasks/student/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapTask).filter((task) => task.studentId === studentId);
  },
  listForInternships(internshipIds: string[]): Task[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/tasks/admin/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapTask).filter((task) => internshipIds.includes(task.internshipId));
  },
  assignToApprovedStudents(
    internshipId: string,
    payload: Pick<Task, "title" | "description" | "dueDate">,
  ): { ok: boolean; error?: string; createdCount?: number } {
    const res = requestSync<Array<Record<string, unknown>>>("POST", "/tasks/admin/assign", {
      internshipId,
      title: payload.title,
      description: payload.description,
      dueDate: payload.dueDate,
    });
    if (!res.ok || !res.data) return { ok: false, error: res.error };
    return { ok: true, createdCount: res.data.length };
  },
  remove(taskId: string): void {
    requestSync("DELETE", `/tasks/admin/${taskId}`);
  },
  markCompleted(taskId: string, studentId: string): { ok: boolean; error?: string } {
    void studentId;
    const res = requestSync("PATCH", `/tasks/student/${taskId}/complete`);
    if (!res.ok) return { ok: false, error: res.error };
    return { ok: true };
  },
};

export const reportsRepo = {
  list(): Report[] {
    const me = usersRepo.getCurrentUser();
    if (!me) return [];
    return me.role === "student" ? this.listForStudent(me.id) : this.listForAdmin(me.id);
  },
  listForStudent(studentId: string): Report[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/reports/student/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapReport).filter((report) => report.studentId === studentId);
  },
  listForAdmin(adminId: string): Report[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/reports/admin/me");
    if (!res.ok || !res.data) return [];
    const internshipIds = internshipsRepo.listByAdmin(adminId).map((internship) => internship.id);
    return res.data.map(mapReport).filter((report) => internshipIds.includes(report.internshipId));
  },
  create(payload: Omit<Report, "id">): Report {
    const res = requestSync<Record<string, unknown>>("POST", "/reports/student", payload);
    if (!res.ok || !res.data) throw new Error(res.error ?? "Failed to submit report");
    return mapReport(res.data);
  },
};

export const feedbackRepo = {
  list(): Feedback[] {
    const me = usersRepo.getCurrentUser();
    if (!me) return [];
    if (me.role === "student") return this.listForStudent(me.id);
    return this.listForAdmin();
  },
  listForStudent(studentId: string): Feedback[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/feedback/student/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapFeedback).filter((feedback) => feedback.studentId === studentId);
  },
  listForAdmin(): Feedback[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/feedback/admin/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapFeedback);
  },
  upsert(payload: Omit<Feedback, "id">): void {
    requestSync("POST", "/feedback/admin/upsert", payload);
  },
  get(studentId: string, internshipId: string): Feedback | undefined {
    return this.list().find((feedback) => feedback.studentId === studentId && feedback.internshipId === internshipId);
  },
};

export const evaluationsRepo = {
  list(): Evaluation[] {
    const me = usersRepo.getCurrentUser();
    if (!me) return [];
    if (me.role === "student") return this.listForStudent(me.id);
    return this.listForAdmin();
  },
  listForStudent(studentId: string): Evaluation[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/evaluations/student/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapEvaluation).filter((evaluation) => evaluation.studentId === studentId);
  },
  listForAdmin(): Evaluation[] {
    const res = requestSync<Array<Record<string, unknown>>>("GET", "/evaluations/admin/me");
    if (!res.ok || !res.data) return [];
    return res.data.map(mapEvaluation);
  },
  upsert(payload: Omit<Evaluation, "id">): { ok: boolean; error?: string } {
    const scoreValue = Number(payload.score);
    if (Number.isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
      return { ok: false, error: "Score must be between 0 and 100." };
    }
    const res = requestSync("POST", "/evaluations/admin/upsert", payload);
    if (!res.ok) return { ok: false, error: res.error };
    return { ok: true };
  },
  get(studentId: string, internshipId: string): Evaluation | undefined {
    return this.list().find((evaluation) => evaluation.studentId === studentId && evaluation.internshipId === internshipId);
  },
};

export const dataToolsRepo = {
  exportAll(): Dataset {
    const res = requestSync<Dataset>("GET", "/admin/data/export");
    if (!res.ok || !res.data) {
      return {
        users: [],
        internships: [],
        applications: [],
        tasks: [],
        reports: [],
        feedbacks: [],
        evaluations: [],
      };
    }

    return {
      ...res.data,
      users: (res.data.users ?? []).map((user) => ({ ...user, password: "" } as User)),
    };
  },
  importAll(payload: unknown): { ok: boolean; error?: string } {
    const res = requestSync("POST", "/admin/data/import", payload);
    if (!res.ok) return { ok: false, error: res.error };
    return { ok: true };
  },
  resetAll(): void {
    requestSync("POST", "/admin/data/reset", {});
  },
};
