import { Link } from "react-router-dom";
import { useAuth } from "../../app/contexts/AuthContext";
import {
  applicationsRepo,
  internshipsRepo,
  tasksRepo,
  usersRepo,
} from "../../shared/storage/repositories";
import { Badge, Card, EmptyState, SectionTitle, StatCard } from "../../shared/ui";
import { DataToolsPanel } from "../data-tools/DataToolsPanel";

export function AdminDashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  const internships = internshipsRepo.listByAdmin(user.id);
  const internshipIds = internships.map((internship) => internship.id);
  const applications = applicationsRepo
    .list()
    .filter((application) => internshipIds.includes(application.internshipId));
  const tasks = tasksRepo.listForInternships(internshipIds);
  const users = usersRepo.list();

  return (
    <div className="space-y-5">
      <SectionTitle>Admin Dashboard</SectionTitle>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Internships Posted" value={internships.length} icon="I" accent="violet" />
        <StatCard
          label="Applications"
          value={applications.length}
          icon="A"
          accent="blue"
        />
        <StatCard
          label="Pending Tasks"
          value={tasks.filter((task) => task.status === "pending").length}
          icon="T"
          accent="amber"
        />
        <StatCard
          label="Registered Users"
          value={users.length}
          icon="U"
          accent="emerald"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold">Recent Internships</h3>
            <Link to="/admin/post" className="text-sm text-violet-300">
              Post New
            </Link>
          </div>

          {internships.length === 0 ? (
            <EmptyState icon="I" text="No internships posted yet." />
          ) : (
            <div className="space-y-2">
              {internships.slice(0, 4).map((internship) => (
                <div key={internship.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                  <p className="font-medium text-slate-100">{internship.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{internship.duration} | {internship.stipend}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold">Recent Applications</h3>
            <Link to="/admin/manage" className="text-sm text-violet-300">
              Manage
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyState icon="A" text="No applications yet." />
          ) : (
            <div className="space-y-2">
              {applications.slice(0, 4).map((application) => {
                const internship = internships.find((item) => item.id === application.internshipId);
                const student = users.find((item) => item.id === application.studentId);
                return (
                  <div key={application.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-100">{student?.name ?? "Student"}</p>
                        <p className="text-xs text-slate-400">{internship?.title ?? "Internship"}</p>
                      </div>
                      <Badge status={application.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <DataToolsPanel />
    </div>
  );
}
