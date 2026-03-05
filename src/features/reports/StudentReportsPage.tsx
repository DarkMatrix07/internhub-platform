import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { applicationsRepo, internshipsRepo, reportsRepo } from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  SectionTitle,
  SelectInput,
  TextArea,
  TextInput,
} from "../../shared/ui";

export function StudentReportsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    internshipId: "",
    week: "",
    summary: "",
    challenges: "",
    learning: "",
  });

  if (!user) return null;

  const reports = reportsRepo.listForStudent(user.id);
  const internships = internshipsRepo.list();
  const approvedApplications = applicationsRepo
    .listForStudent(user.id)
    .filter((application) => application.status === "approved");

  const submitReport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.internshipId || !form.week || !form.summary || !form.challenges || !form.learning) {
      pushToast("Please complete all report fields.", "warning");
      return;
    }

    const allowed = approvedApplications.some(
      (application) => application.internshipId === form.internshipId,
    );
    if (!allowed) {
      pushToast("Report can be submitted only for approved internships.", "error");
      return;
    }

    reportsRepo.create({
      studentId: user.id,
      internshipId: form.internshipId,
      week: form.week,
      summary: form.summary,
      challenges: form.challenges,
      learning: form.learning,
    });

    setModalOpen(false);
    setForm({ internshipId: "", week: "", summary: "", challenges: "", learning: "" });
    refresh();
    pushToast("Report submitted.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle>Progress Reports</SectionTitle>
        {approvedApplications.length > 0 ? (
          <Button onClick={() => setModalOpen(true)}>Submit Report</Button>
        ) : null}
      </div>

      {reports.length === 0 ? (
        <EmptyState icon="R" text="No reports submitted yet." />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const internship = internships.find((item) => item.id === report.internshipId);
            return (
              <Card key={report.id}>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-100">Week {report.week}</p>
                    <p className="text-xs text-slate-400">{internship?.title ?? "Internship"}</p>
                  </div>
                  <Badge status="completed" />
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Submit Weekly Report">
        <form className="space-y-3" onSubmit={submitReport}>
          <SelectInput
            label="Internship"
            value={form.internshipId}
            onChange={(event) => setForm((prev) => ({ ...prev, internshipId: event.target.value }))}
            required
          >
            <option value="">Select internship</option>
            {approvedApplications.map((application) => {
              const internship = internships.find((item) => item.id === application.internshipId);
              return (
                <option key={application.id} value={application.internshipId}>
                  {internship?.title ?? "Internship"}
                </option>
              );
            })}
          </SelectInput>

          <TextInput
            label="Week Number"
            type="number"
            min={1}
            value={form.week}
            onChange={(event) => setForm((prev) => ({ ...prev, week: event.target.value }))}
            required
          />
          <TextArea
            label="Summary"
            rows={3}
            value={form.summary}
            onChange={(event) => setForm((prev) => ({ ...prev, summary: event.target.value }))}
            required
          />
          <TextArea
            label="Challenges"
            rows={2}
            value={form.challenges}
            onChange={(event) => setForm((prev) => ({ ...prev, challenges: event.target.value }))}
            required
          />
          <TextArea
            label="Learning"
            rows={2}
            value={form.learning}
            onChange={(event) => setForm((prev) => ({ ...prev, learning: event.target.value }))}
            required
          />

          <Button type="submit" className="w-full">
            Submit
          </Button>
        </form>
      </Modal>
    </div>
  );
}

