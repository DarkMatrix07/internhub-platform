import clsx from "clsx";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface NavLinkItem {
  to: string;
  label: string;
  icon: string;
}

function BaseLayout({ title, links }: { title: string; links: NavLinkItem[] }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const initials = user?.name?.slice(0, 1).toUpperCase() ?? "?";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 lg:flex">
      {mobileOpen && (
        <button
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside
        className={clsx(
          "fixed left-0 top-0 z-30 h-screen w-64 border-r border-slate-800 bg-slate-950 p-4 transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="mb-5 border-b border-slate-800 pb-4">
          <p className="text-lg font-bold text-violet-300">InternHub</p>
          <p className="mt-1 text-xs text-slate-400">{title}</p>
        </div>

        <div className="mb-4 rounded-lg bg-slate-900 p-3">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>

        <nav className="space-y-1">
          {links.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                  active
                    ? "bg-violet-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white",
                )}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={logout}
          className="mt-5 w-full rounded-lg border border-red-700 px-3 py-2 text-sm text-red-300 hover:bg-red-900/30"
        >
          Logout
        </button>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col lg:ml-64">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950 px-4">
          <button
            className="rounded border border-slate-700 px-2 py-1 text-sm text-slate-300 lg:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            Menu
          </button>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:block">{user?.role}</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-xs font-bold">
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const adminLinks: NavLinkItem[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "A" },
  { to: "/admin/post", label: "Post Internship", icon: "P" },
  { to: "/admin/manage", label: "Manage Internships", icon: "M" },
  { to: "/admin/tasks", label: "Tasks Board", icon: "T" },
  { to: "/admin/reports", label: "Reports", icon: "R" },
  { to: "/admin/feedback", label: "Feedback", icon: "F" },
  { to: "/admin/evaluations", label: "Evaluations", icon: "E" },
];

const studentLinks: NavLinkItem[] = [
  { to: "/student/dashboard", label: "Dashboard", icon: "A" },
  { to: "/student/apply", label: "Browse Internships", icon: "B" },
  { to: "/student/applications", label: "My Applications", icon: "M" },
  { to: "/student/tasks", label: "My Tasks", icon: "T" },
  { to: "/student/reports", label: "Progress Reports", icon: "R" },
  { to: "/student/feedback", label: "Mentor Feedback", icon: "F" },
  { to: "/student/evaluations", label: "My Evaluation", icon: "E" },
];

export function AdminLayout() {
  return <BaseLayout title="Admin Panel" links={adminLinks} />;
}

export function StudentLayout() {
  return <BaseLayout title="Student Panel" links={studentLinks} />;
}
