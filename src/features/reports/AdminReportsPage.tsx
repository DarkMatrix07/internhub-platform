import { useAuth } from "../../app/contexts/AuthContext";
import { reportsRepo, usersRepo } from "../../shared/storage/repositories";
import { Card, EmptyState, SectionTitle } from "../../shared/ui";

export function AdminReportsPage() {
  const { user } = useAuth();
  if (!user) return null;

  const reports = reportsRepo.listForAdmin(user.id);
  const users = usersRepo.list();

  return (
    <div className="space-y-5">
      <SectionTitle>Reports</SectionTitle>

      {reports.length === 0 ? (
        <EmptyState icon="R" text="No reports submitted yet." />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const student = users.find((item) => item.id === report.studentId);
            return (
              <Card key={report.id}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-100">Week {report.week}</p>
                    <p className="text-xs text-slate-400">{student?.name ?? "Student"}</p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400">Summary</p>
                    <p className="text-sm text-slate-200">{report.summary}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Challenges</p>
                    <p className="text-sm text-slate-200">{report.challenges}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Learning</p>
                    <p className="text-sm text-slate-200">{report.learning}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
