import clsx from "clsx";

const fieldClass =
  "w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-violet-500";

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-sm font-medium text-slate-300">{children}</label>;
}

export function TextInput({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <input className={clsx(fieldClass, className)} {...props} />
    </div>
  );
}

export function TextArea({
  label,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <textarea className={clsx(fieldClass, "resize-y", className)} {...props} />
    </div>
  );
}

export function SelectInput({
  label,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <select className={clsx(fieldClass, className)} {...props}>
        {children}
      </select>
    </div>
  );
}
