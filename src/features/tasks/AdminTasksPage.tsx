import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { internshipsRepo, tasksRepo, usersRepo } from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import { Badge, Button, Card, EmptyState, SectionTitle, SelectInput, TextArea, TextInput } from "../../shared/ui";

export function AdminTasksPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [selectedInternshipId, setSelectedInternshipId] = useState("");
  const [taskForm, setTaskForm] = useState({ title: "", description: "", dueDate: "" });

  if (!user) return null;

  const internships = internshipsRepo.listByAdmin(user.id);
  const users = usersRepo.list();

  const internshipIds = internships.map((internship) => internship.id);
  const allTasks = tasksRepo.listForInternships(internshipIds);

  const selectedInternship = internships.find((internship) => internship.id === selectedInternshipId) ?? null;
  const visibleTasks = selectedInternship
    ? allTasks.filter((task) => task.internshipId === selectedInternship.id)
    : allTasks;

  const assignTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedInternshipId) {
      pushToast("Select an internship first.", "warning");
      return;
    }

    const result = tasksRepo.assignToApprovedStudents(selectedInternshipId, taskForm);
    if (!result.ok) {
      pushToast(result.error ?? "Task assignment failed.", "error");
      return;
    }

    pushToast(`Task assigned to ${result.createdCount ?? 0} student(s).`);
    setTaskForm({ title: "", description: "", dueDate: "" });
    refresh();
  };

  const removeTask = (taskId: string) => {
    tasksRepo.remove(taskId);
    pushToast("Task removed.", "warning");
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>Tasks Board</SectionTitle>

      {internships.length === 0 ? (
        <EmptyState icon="T" text="Post an internship first to assign tasks." />
      ) : (
        <>
          <Card>
            <h3 className="mb-3 text-base font-semibold">Assign Task</h3>
            <form className="space-y-3" onSubmit={assignTask}>
              <SelectInput
                label="Internship"
                value={selectedInternshipId}
                onChange={(event) => setSelectedInternshipId(event.target.value)}
                required
              >
                <option value="">Select internship</option>
                {internships.map((internship) => (
                  <option key={internship.id} value={internship.id}>
                    {internship.title}
                  </option>
                ))}
              </SelectInput>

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

              <Button type="submit">Assign</Button>
            </form>
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold">Assigned Tasks</h3>
              <p className="text-sm text-slate-400">
                Pending: {allTasks.filter((task) => task.status === "pending").length} | Completed: {allTasks.filter((task) => task.status === "completed").length}
              </p>
            </div>

            {visibleTasks.length === 0 ? (
              <EmptyState icon="T" text="No tasks found." />
            ) : (
              <div className="space-y-2">
                {visibleTasks.map((task) => {
                  const student = users.find((item) => item.id === task.studentId);
                  const internship = internships.find((item) => item.id === task.internshipId);
                  return (
                    <div
                      key={task.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3"
                    >
                      <div>
                        <p className="font-medium text-slate-100">{task.title}</p>
                        <p className="text-xs text-slate-400">
                          {student?.name ?? "Student"} | {internship?.title ?? "Internship"} | Due: {task.dueDate}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge status={task.status} />
                        <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => removeTask(task.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}



