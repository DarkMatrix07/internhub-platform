import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import {
  applicationsRepo,
  internshipsRepo,
  tasksRepo,
  usersRepo,
} from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import { Badge, Button, Card, EmptyState, Modal, SectionTitle, TextArea, TextInput } from "../../shared/ui";

export function AdminManageInternshipsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [selectedInternshipId, setSelectedInternshipId] = useState<string>("");
  const [taskForm, setTaskForm] = useState({ title: "", description: "", dueDate: "" });

  if (!user) return null;

  const internships = internshipsRepo.listByAdmin(user.id);
  const users = usersRepo.list();

  const openAssignTask = (internshipId: string) => {
    setSelectedInternshipId(internshipId);
    setTaskModalOpen(true);
  };

  const closeAssignTask = () => {
    setTaskModalOpen(false);
    setTaskForm({ title: "", description: "", dueDate: "" });
  };

  const updateApplicationStatus = (
    applicationId: string,
    status: "pending" | "approved" | "rejected",
  ) => {
    applicationsRepo.updateStatus(applicationId, status);
    refresh();
    pushToast(`Application marked ${status}.`);
  };

  const removeInternship = (internshipId: string) => {
    internshipsRepo.remove(internshipId);
    refresh();
    pushToast("Internship removed.", "warning");
  };

  const assignTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = tasksRepo.assignToApprovedStudents(selectedInternshipId, taskForm);
    if (!result.ok) {
      pushToast(result.error ?? "Task assignment failed.", "error");
      return;
    }

    pushToast(`Task assigned to ${result.createdCount ?? 0} approved student(s).`);
    closeAssignTask();
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>Manage Internships</SectionTitle>

      {internships.length === 0 ? (
        <EmptyState icon="I" text="No internships posted yet." />
      ) : (
        <div className="space-y-4">
          {internships.map((internship) => {
            const applications = applicationsRepo.listForInternship(internship.id);
            return (
              <Card key={internship.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-100">{internship.title}</h3>
                    <p className="mt-1 text-sm text-slate-300">{internship.description}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {internship.duration} | {internship.stipend} | Deadline: {internship.deadline}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => openAssignTask(internship.id)}>
                      Assign Task
                    </Button>
                    <Button variant="danger" onClick={() => removeInternship(internship.id)}>
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-800 pt-4">
                  <p className="mb-3 text-sm font-semibold text-slate-300">Applications ({applications.length})</p>

                  {applications.length === 0 ? (
                    <p className="text-sm text-slate-500">No applications yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {applications.map((application) => {
                        const student = users.find((item) => item.id === application.studentId);
                        return (
                          <div
                            key={application.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3"
                          >
                            <div>
                              <p className="text-sm font-medium text-slate-100">{student?.name ?? "Student"}</p>
                              <p className="text-xs text-slate-400">{student?.email ?? "unknown@email"}</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Badge status={application.status} />
                              <Button
                                variant="success"
                                className="px-2 py-1 text-xs"
                                onClick={() => updateApplicationStatus(application.id, "approved")}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                className="px-2 py-1 text-xs"
                                onClick={() => updateApplicationStatus(application.id, "rejected")}
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={taskModalOpen} onClose={closeAssignTask} title="Assign Task to Approved Students">
        <form className="space-y-3" onSubmit={assignTask}>
          <TextInput
            label="Task Title"
            value={taskForm.title}
            onChange={(event) => setTaskForm((prev) => ({ ...prev, title: event.target.value }))}
            required
          />
          <TextArea
            label="Description"
            rows={3}
            value={taskForm.description}
            onChange={(event) => setTaskForm((prev) => ({ ...prev, description: event.target.value }))}
            required
          />
          <TextInput
            label="Due Date"
            type="date"
            value={taskForm.dueDate}
            onChange={(event) => setTaskForm((prev) => ({ ...prev, dueDate: event.target.value }))}
            required
          />

          <Button type="submit" className="w-full">
            Assign
          </Button>
        </form>
      </Modal>
    </div>
  );
}

