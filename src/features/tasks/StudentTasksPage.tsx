import { useState } from "react";
import { useAuth } from "../../app/contexts/AuthContext";
import { useToast } from "../../app/contexts/ToastContext";
import { internshipsRepo, tasksRepo } from "../../shared/storage/repositories";
import { useRefreshSignal } from "../../shared/hooks/useRefreshSignal";
import { Badge, Button, Card, EmptyState, SectionTitle } from "../../shared/ui";

export function StudentTasksPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { refresh } = useRefreshSignal();
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");

  if (!user) return null;

  const tasks = tasksRepo.listForStudent(user.id);
  const internships = internshipsRepo.list();

  const pendingCount = tasks.filter((task) => task.status === "pending").length;
  const completedCount = tasks.filter((task) => task.status === "completed").length;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  const visibleTasks = tasks.filter((task) => (filter === "all" ? true : task.status === filter));

  const completeTask = (taskId: string) => {
    const result = tasksRepo.markCompleted(taskId, user.id);
    if (!result.ok) {
      pushToast(result.error ?? "Could not update task.", "error");
      return;
    }
    pushToast("Task marked complete.");
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionTitle>My Tasks</SectionTitle>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-6">
            <div>
              <p className="text-2xl font-bold text-amber-300">{pendingCount}</p>
              <p className="text-xs text-slate-400">Pending</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-300">{completedCount}</p>
              <p className="text-xs text-slate-400">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-100">{tasks.length}</p>
              <p className="text-xs text-slate-400">Total</p>
            </div>
          </div>

          <div>
            <p className="text-right text-2xl font-bold text-violet-300">{progress}%</p>
            <p className="text-xs text-slate-400">Complete</p>
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-800">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-emerald-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "completed"] as const).map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-full px-4 py-1 text-xs font-semibold capitalize ${
              filter === item
                ? "bg-violet-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <EmptyState icon="T" text="No tasks assigned yet." />
      ) : visibleTasks.length === 0 ? (
        <EmptyState icon="T" text="No tasks in this filter." />
      ) : (
        <div className="space-y-2">
          {visibleTasks.map((task) => {
            const internship = internships.find((item) => item.id === task.internshipId);
            const isCompleted = task.status === "completed";
            return (
              <Card key={task.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={`font-medium ${isCompleted ? "text-slate-500 line-through" : "text-slate-100"}`}>
                      {task.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-300">{task.description}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {internship?.title ?? "Internship"} | Due: {task.dueDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge status={task.status} />
                    {!isCompleted ? (
                      <Button variant="success" className="px-3 py-1 text-xs" onClick={() => completeTask(task.id)}>
                        Mark Done
                      </Button>
                    ) : null}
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

