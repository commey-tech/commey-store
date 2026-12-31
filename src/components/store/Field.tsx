type Props = {
  name: string; label: string; error?: string; hint?: string; textarea?: boolean; className?: string; idPrefix?: string;
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, "type" | "autoComplete" | "defaultValue" | "placeholder" | "required" | "minLength" | "inputMode">;

export function Field({ name, label, error, hint, textarea, className, idPrefix, ...input }: Props) {
  const id = idPrefix ? `${idPrefix}-${name}` : name;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const shared = { id, name, className: "field", "aria-invalid": !!error, "aria-describedby": describedBy };
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      {textarea ? <textarea {...shared} rows={4} defaultValue={input.defaultValue} /> : <input {...shared} {...input} />}
      {error ? <p id={`${id}-error`} className="error">{error}</p> : hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-ash">{hint}</p>}
    </div>
  );
}
