import { useAuth } from "../../app/contexts/AuthContext";
import { feedbackRepo, internshipsRepo } from "../../shared/storage/repositories";
import { Card, EmptyState, SectionTitle } from "../../shared/ui";

export function StudentFeedbackPage() {
  const { user } = useAuth();
  if (!user) return null;

  const feedbacks = feedbackRepo.listForStudent(user.id);
  const internships = internshipsRepo.list();

  return (
    <div className="space-y-5">
      <SectionTitle>Mentor Feedback</SectionTitle>

      {feedbacks.length === 0 ? (
        <EmptyState icon="F" text="No feedback received yet." />
      ) : (
        <div className="space-y-3">
          {feedbacks.map((feedback) => {
            const internship = internships.find((item) => item.id === feedback.internshipId);
            return (
              <Card key={feedback.id}>
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-semibold text-slate-100">{internship?.title ?? "Internship"}</p>
                  <p className="text-sm text-amber-300">{feedback.rating}/5</p>
                </div>
                <p className="rounded-lg border border-violet-700/50 bg-violet-900/20 p-3 text-sm text-slate-200">
                  "{feedback.comment}"
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
