import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { applicationsRepo, internshipsRepo } from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import { Badge, Button, Card, EmptyState, Modal, SectionTitle, TextInput } from "../../shared/ui";
import type { Internship } from "../../shared/types/domain";

export function StudentApplyInternshipsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<Internship | null>(null);

  if (!user) return null;

  const internships = internshipsRepo.list();
  const myApps = applicationsRepo.listForStudent(user.id);

  const filtered = internships.filter((internship) => {
    const token = search.toLowerCase();
    return (
      internship.title.toLowerCase().includes(token) ||
      internship.skills.toLowerCase().includes(token)
    );
  });

  const hasApplied = (internshipId: string) =>
    myApps.some((application) => application.internshipId === internshipId);

  const applyToInternship = (internshipId: string) => {
    const result = applicationsRepo.apply(internshipId, user.id);
    if (!result.ok) {
      pushToast(result.error ?? "Could not apply.", "error");
      return;
    }

    pushToast("Application submitted.");
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>Browse Internships</SectionTitle>

      <div className="max-w-md">
        <TextInput
          placeholder="Search by title or skills"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="S" text="No internships found." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((internship) => (
            <Card key={internship.id} className="cursor-pointer" >
              <button className="w-full text-left" onClick={() => setDetail(internship)}>
                <h3 className="text-base font-semibold text-slate-100">{internship.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-300">{internship.description}</p>

                <div className="mt-2 flex flex-wrap gap-1">
                  {internship.skills.split(",").map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-violet-700 bg-violet-900/40 px-2 py-0.5 text-xs text-violet-200"
                    >
                      {skill.trim()}
                    </span>
                  ))}
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  {internship.duration} | {internship.stipend} | {internship.deadline}
                </p>
              </button>

              <div className="mt-3">
                {hasApplied(internship.id) ? (
                  <Badge status="pending" />
                ) : (
                  <Button className="w-full" onClick={() => applyToInternship(internship.id)}>
                    Apply Now
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.title ?? "Internship"}
      >
        {detail ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-300">{detail.description}</p>
            <div className="flex flex-wrap gap-1">
              {detail.skills.split(",").map((skill) => (
                <span key={skill} className="rounded-full bg-violet-900/40 px-2 py-0.5 text-xs text-violet-200">
                  {skill.trim()}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-400">
              Duration: {detail.duration} | Stipend: {detail.stipend} | Deadline: {detail.deadline}
            </p>
            {hasApplied(detail.id) ? (
              <div className="space-y-2">
                <Badge status="pending" />
                <p className="text-xs text-slate-400">Already applied.</p>
              </div>
            ) : (
              <Button className="w-full" onClick={() => applyToInternship(detail.id)}>
                Apply Now
              </Button>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

