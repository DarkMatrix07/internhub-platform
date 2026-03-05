import { Navigate, createBrowserRouter } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { RequireAuth } from "./guards/RequireAuth";
import { RequireRole } from "./guards/RequireRole";
import { AdminLayout } from "./layouts/AdminLayout";
import { StudentLayout } from "./layouts/StudentLayout";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { AdminDashboardPage } from "../features/dashboard/AdminDashboardPage";
import { StudentDashboardPage } from "../features/dashboard/StudentDashboardPage";
import { AdminPostInternshipPage } from "../features/internships/AdminPostInternshipPage";
import { AdminManageInternshipsPage } from "../features/internships/AdminManageInternshipsPage";
import { StudentApplyInternshipsPage } from "../features/internships/StudentApplyInternshipsPage";
import { StudentMyApplicationsPage } from "../features/internships/StudentMyApplicationsPage";
import { AdminTasksPage } from "../features/tasks/AdminTasksPage";
import { StudentTasksPage } from "../features/tasks/StudentTasksPage";
import { AdminReportsPage } from "../features/reports/AdminReportsPage";
import { StudentReportsPage } from "../features/reports/StudentReportsPage";
import { AdminFeedbackPage } from "../features/feedback/AdminFeedbackPage";
import { StudentFeedbackPage } from "../features/feedback/StudentFeedbackPage";
import { AdminEvaluationsPage } from "../features/evaluations/AdminEvaluationsPage";
import { StudentEvaluationsPage } from "../features/evaluations/StudentEvaluationsPage";

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
}

function LoginRedirect() {
  const { user } = useAuth();
  if (!user) return <LoginPage />;
  return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
}

function RegisterRedirect() {
  const { user } = useAuth();
  if (!user) return <RegisterPage />;
  return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootRedirect />,
  },
  {
    path: "/login",
    element: <LoginRedirect />,
  },
  {
    path: "/register",
    element: <RegisterRedirect />,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <RequireRole role="admin" />,
        children: [
          {
            path: "/admin",
            element: <AdminLayout />,
            children: [
              { path: "dashboard", element: <AdminDashboardPage /> },
              { path: "post", element: <AdminPostInternshipPage /> },
              { path: "manage", element: <AdminManageInternshipsPage /> },
              { path: "tasks", element: <AdminTasksPage /> },
              { path: "reports", element: <AdminReportsPage /> },
              { path: "feedback", element: <AdminFeedbackPage /> },
              { path: "evaluations", element: <AdminEvaluationsPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireRole role="student" />,
        children: [
          {
            path: "/student",
            element: <StudentLayout />,
            children: [
              { path: "dashboard", element: <StudentDashboardPage /> },
              { path: "apply", element: <StudentApplyInternshipsPage /> },
              { path: "applications", element: <StudentMyApplicationsPage /> },
              { path: "tasks", element: <StudentTasksPage /> },
              { path: "reports", element: <StudentReportsPage /> },
              { path: "feedback", element: <StudentFeedbackPage /> },
              { path: "evaluations", element: <StudentEvaluationsPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
