import clsx from "clsx";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={clsx("rounded-2xl border border-slate-800 bg-slate-900 p-5", className)}>
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="mb-5 text-2xl font-bold text-slate-100">{children}</h1>;
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "success" | "outline";
}) {
  const base = "rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-violet-400";

  const variants: Record<NonNullable<typeof variant>, string> = {
    primary: "bg-violet-600 text-white hover:bg-violet-500",
    secondary: "bg-slate-700 text-slate-100 hover:bg-slate-600",
    danger: "bg-red-600 text-white hover:bg-red-500",
    success: "bg-emerald-600 text-white hover:bg-emerald-500",
    outline: "border border-slate-600 bg-transparent text-slate-200 hover:bg-slate-800",
  };

  return (
    <button className={clsx(base, variants[variant], className)} {...props}>
      {children}
    </button>
  );
}

export function Badge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "border-amber-700 bg-amber-900/40 text-amber-300",
    approved: "border-emerald-700 bg-emerald-900/40 text-emerald-300",
    rejected: "border-red-700 bg-red-900/40 text-red-300",
    completed: "border-blue-700 bg-blue-900/40 text-blue-300",
    active: "border-violet-700 bg-violet-900/40 text-violet-300",
    incomplete: "border-slate-700 bg-slate-800 text-slate-300",
  };

  return (
    <span
      className={clsx(
        "inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold capitalize",
        styles[status] ?? "border-slate-700 bg-slate-800 text-slate-300",
      )}
    >
      {status}
    </span>
  );
}

export function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-10 text-center text-slate-400">
      <div className="mb-2 text-4xl">{icon}</div>
      <p>{text}</p>
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  accent = "violet",
}: {
  label: string;
  value: string | number;
  icon: string;
  accent?: "violet" | "blue" | "emerald" | "amber";
}) {
  const accentStyles = {
    violet: "border-violet-800 bg-violet-950/50",
    blue: "border-blue-800 bg-blue-950/40",
    emerald: "border-emerald-800 bg-emerald-950/40",
    amber: "border-amber-800 bg-amber-950/40",
  } as const;

  return (
    <Card className={clsx("border", accentStyles[accent])}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className="mt-1 text-3xl font-bold text-slate-100">{value}</p>
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </Card>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-700 p-4">
          <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
          <button className="text-slate-400 hover:text-slate-200" onClick={onClose}>
            x
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
