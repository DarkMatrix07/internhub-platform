import { useAuth } from "../../app/contexts/AuthContext";
import { applicationsRepo, internshipsRepo } from "../../shared/storage/repositories";
import { Badge, Card, EmptyState, SectionTitle } from "../../shared/ui";

export function StudentMyApplicationsPage() {
  const { user } = useAuth();
  if (!user) return null;

  const myApps = applicationsRepo.listForStudent(user.id);
  const internships = internshipsRepo.list();

  return (
    <div className="space-y-5">
      <SectionTitle>My Applications</SectionTitle>

      {myApps.length === 0 ? (
        <EmptyState icon="A" text="No applications yet." />
      ) : (
        <div className="space-y-3">
          {myApps.map((application) => {
            const internship = internships.find((item) => item.id === application.internshipId);
            return (
              <Card key={application.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">{internship?.title ?? "Internship"}</h3>
                    <p className="mt-1 text-sm text-slate-300">{internship?.description ?? "No description"}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {internship?.duration ?? "-"} | {internship?.stipend ?? "-"}
                    </p>
                  </div>

                  <Badge status={application.status} />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
