import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import {
  applicationsRepo,
  feedbackRepo,
  internshipsRepo,
  usersRepo,
} from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import { Button, Card, EmptyState, Modal, SectionTitle, SelectInput, TextArea } from "../../shared/ui";

interface ModalPayload {
  internshipId: string;
  studentId: string;
}

export function AdminFeedbackPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [modal, setModal] = useState<ModalPayload | null>(null);
  const [form, setForm] = useState({ rating: "5", comment: "" });

  if (!user) return null;

  const internships = internshipsRepo.listByAdmin(user.id);
  const internshipIds = internships.map((internship) => internship.id);
  const approvedApplications = applicationsRepo
    .list()
    .filter(
      (application) =>
        internshipIds.includes(application.internshipId) && application.status === "approved",
    );
  const users = usersRepo.list();

  const openModal = (payload: ModalPayload) => {
    const existing = feedbackRepo.get(payload.studentId, payload.internshipId);
    setForm({
      rating: existing?.rating ?? "5",
      comment: existing?.comment ?? "",
    });
    setModal(payload);
  };

  const closeModal = () => {
    setModal(null);
    setForm({ rating: "5", comment: "" });
  };

  const submitFeedback = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!modal) return;

    if (Number(form.rating) < 1 || Number(form.rating) > 5) {
      pushToast("Rating must be between 1 and 5.", "error");
      return;
    }

    feedbackRepo.upsert({
      internshipId: modal.internshipId,
      studentId: modal.studentId,
      rating: form.rating,
      comment: form.comment,
    });

    pushToast("Feedback saved.");
    closeModal();
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>Feedback</SectionTitle>

      {approvedApplications.length === 0 ? (
        <EmptyState icon="F" text="No approved students yet." />
      ) : (
        <div className="space-y-3">
          {approvedApplications.map((application) => {
            const student = users.find((item) => item.id === application.studentId);
            const internship = internships.find((item) => item.id === application.internshipId);
            const existing = feedbackRepo.get(application.studentId, application.internshipId);

            return (
              <Card key={application.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-100">{student?.name ?? "Student"}</p>
                    <p className="text-xs text-slate-400">{internship?.title ?? "Internship"}</p>
                    {existing ? (
                      <p className="mt-1 text-xs text-amber-300">Rating: {existing.rating}/5</p>
                    ) : null}
                  </div>

                  <Button onClick={() => openModal({ internshipId: application.internshipId, studentId: application.studentId })}>
                    {existing ? "Edit Feedback" : "Add Feedback"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={closeModal} title="Mentor Feedback">
        <form className="space-y-3" onSubmit={submitFeedback}>
          <SelectInput
            label="Rating"
            value={form.rating}
            onChange={(event) => setForm((prev) => ({ ...prev, rating: event.target.value }))}
          >
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Average</option>
            <option value="2">2 - Needs improvement</option>
            <option value="1">1 - Poor</option>
          </SelectInput>

          <TextArea
            label="Comment"
            rows={4}
            value={form.comment}
            onChange={(event) => setForm((prev) => ({ ...prev, comment: event.target.value }))}
            required
          />

          <Button type="submit" className="w-full">
            Save Feedback
          </Button>
        </form>
      </Modal>
    </div>
  );
}

