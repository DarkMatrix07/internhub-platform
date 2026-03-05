import clsx from "clsx";
import { useToast } from "../../app/contexts/ToastContext";

export function ToastViewport() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed right-4 top-4 z-[60] flex w-80 max-w-[90vw] flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={clsx(
            "rounded-lg px-4 py-3 text-left text-sm text-white shadow-lg",
            toast.type === "error" && "bg-red-600",
            toast.type === "warning" && "bg-amber-600",
            toast.type === "success" && "bg-emerald-600",
          )}
        >
          {toast.message}
        </button>
      ))}
    </div>
  );
}
