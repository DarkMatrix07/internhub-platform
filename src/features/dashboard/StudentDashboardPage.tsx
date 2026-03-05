import { Link } from "react-router-dom";
import { useAuth } from "../../app/contexts/AuthContext";
import { applicationsRepo, internshipsRepo, tasksRepo } from "../../shared/storage/repositories";
import { Badge, Card, EmptyState, SectionTitle, StatCard } from "../../shared/ui";

export function StudentDashboardPage() {
  const { user } = useAuth();
  if (!user) return null;

  const internships = internshipsRepo.list();
  const myApps = applicationsRepo.listForStudent(user.id);
  const myTasks = tasksRepo.listForStudent(user.id);

  const approvedCount = myApps.filter((application) => application.status === "approved").length;

  return (
    <div className="space-y-5">
      <SectionTitle>Student Dashboard</SectionTitle>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Available Internships" value={internships.length} icon="I" accent="violet" />
        <StatCard label="My Applications" value={myApps.length} icon="A" accent="blue" />
        <StatCard
          label="Pending Tasks"
          value={myTasks.filter((task) => task.status === "pending").length}
          icon="T"
          accent="amber"
        />
        <StatCard label="Approved" value={approvedCount} icon="O" accent="emerald" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold">My Applications</h3>
            <Link to="/student/applications" className="text-sm text-violet-300">
              View All
            </Link>
          </div>

          {myApps.length === 0 ? (
            <EmptyState icon="A" text="No applications yet." />
          ) : (
            <div className="space-y-2">
              {myApps.slice(0, 4).map((application) => {
                const internship = internships.find((item) => item.id === application.internshipId);
                return (
                  <div key={application.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-100">{internship?.title ?? "Internship"}</p>
                      <Badge status={application.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold">My Tasks</h3>
            <Link to="/student/tasks" className="text-sm text-violet-300">
              Open Tasks
            </Link>
          </div>

          {myTasks.length === 0 ? (
            <EmptyState icon="T" text="No tasks assigned yet." />
          ) : (
            <div className="space-y-2">
              {myTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-slate-100">{task.title}</p>
                    <Badge status={task.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Due: {task.dueDate}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
