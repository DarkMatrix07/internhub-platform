import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import {
  applicationsRepo,
  evaluationsRepo,
  internshipsRepo,
  usersRepo,
} from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import { Badge, Button, Card, EmptyState, Modal, SectionTitle, SelectInput, TextArea, TextInput } from "../../shared/ui";

interface ModalPayload {
  internshipId: string;
  studentId: string;
}

interface EvaluationFormState {
  score: string;
  remarks: string;
  completionStatus: "completed" | "incomplete";
}

export function AdminEvaluationsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [modal, setModal] = useState<ModalPayload | null>(null);
  const [form, setForm] = useState<EvaluationFormState>({
    score: "",
    remarks: "",
    completionStatus: "completed",
  });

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
    const existing = evaluationsRepo.get(payload.studentId, payload.internshipId);
    setForm({
      score: existing?.score ?? "",
      remarks: existing?.remarks ?? "",
      completionStatus: existing?.completionStatus ?? "completed",
    });
    setModal(payload);
  };

  const closeModal = () => {
    setModal(null);
    setForm({ score: "", remarks: "", completionStatus: "completed" });
  };

  const submitEvaluation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!modal) return;

    const result = evaluationsRepo.upsert({
      internshipId: modal.internshipId,
      studentId: modal.studentId,
      score: form.score,
      remarks: form.remarks,
      completionStatus: form.completionStatus,
    });

    if (!result.ok) {
      pushToast(result.error ?? "Evaluation failed.", "error");
      return;
    }

    pushToast("Evaluation saved.");
    closeModal();
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>Evaluations</SectionTitle>

      {approvedApplications.length === 0 ? (
        <EmptyState icon="E" text="No approved students available for evaluation." />
      ) : (
        <div className="space-y-3">
          {approvedApplications.map((application) => {
            const student = users.find((item) => item.id === application.studentId);
            const internship = internships.find((item) => item.id === application.internshipId);
            const existing = evaluationsRepo.get(application.studentId, application.internshipId);

            return (
              <Card key={application.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-100">{student?.name ?? "Student"}</p>
                    <p className="text-xs text-slate-400">{internship?.title ?? "Internship"}</p>
                    {existing ? (
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="text-violet-300">Score: {existing.score}/100</span>
                        <Badge status={existing.completionStatus} />
                      </div>
                    ) : null}
                  </div>

                  <Button onClick={() => openModal({ internshipId: application.internshipId, studentId: application.studentId })}>
                    {existing ? "Edit Evaluation" : "Submit Evaluation"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={closeModal} title="Final Evaluation">
        <form className="space-y-3" onSubmit={submitEvaluation}>
          <TextInput
            label="Overall Score (0-100)"
            type="number"
            min={0}
            max={100}
            value={form.score}
            onChange={(event) => setForm((prev) => ({ ...prev, score: event.target.value }))}
            required
          />

          <TextArea
            label="Remarks"
            rows={3}
            value={form.remarks}
            onChange={(event) => setForm((prev) => ({ ...prev, remarks: event.target.value }))}
            required
          />

          <SelectInput
            label="Completion Status"
            value={form.completionStatus}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                completionStatus: event.target.value as "completed" | "incomplete",
              }))
            }
          >
            <option value="completed">Completed</option>
            <option value="incomplete">Incomplete</option>
          </SelectInput>

          <Button type="submit" className="w-full">
            Save Evaluation
          </Button>
        </form>
      </Modal>
    </div>
  );
}

