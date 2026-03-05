import { useAuth } from "../../app/contexts/AuthContext";
import { evaluationsRepo, internshipsRepo } from "../../shared/storage/repositories";
import { Badge, Card, EmptyState, SectionTitle } from "../../shared/ui";

function scoreGrade(score: number): { grade: string; color: string } {
  if (score >= 90) return { grade: "A+", color: "text-emerald-300" };
  if (score >= 80) return { grade: "A", color: "text-emerald-300" };
  if (score >= 70) return { grade: "B", color: "text-blue-300" };
  if (score >= 60) return { grade: "C", color: "text-amber-300" };
  return { grade: "D", color: "text-red-300" };
}

export function StudentEvaluationsPage() {
  const { user } = useAuth();
  if (!user) return null;

  const evaluations = evaluationsRepo.listForStudent(user.id);
  const internships = internshipsRepo.list();

  return (
    <div className="space-y-5">
      <SectionTitle>My Evaluation</SectionTitle>

      {evaluations.length === 0 ? (
        <EmptyState icon="E" text="No evaluations yet." />
      ) : (
        <div className="space-y-3">
          {evaluations.map((evaluation) => {
            const internship = internships.find((item) => item.id === evaluation.internshipId);
            const score = Number(evaluation.score);
            const grade = scoreGrade(score);
            return (
              <Card key={evaluation.id}>
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-100">{internship?.title ?? "Internship"}</h3>
                    <Badge status={evaluation.completionStatus} />
                  </div>

                  <div className="text-right">
                    <p className={`text-4xl font-bold ${grade.color}`}>{grade.grade}</p>
                    <p className="text-xs text-slate-400">{evaluation.score}/100</p>
                  </div>
                </div>

                <p className="rounded-lg border border-slate-700 bg-slate-950/40 p-3 text-sm text-slate-200">
                  {evaluation.remarks}
                </p>

                <div className="mt-3">
                  <div className="h-2 rounded-full bg-slate-800">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                      style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
                    />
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
