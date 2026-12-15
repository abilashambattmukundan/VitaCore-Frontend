import { useId, type InputHTMLAttributes } from "react";

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField(props: TextFieldProps) {
  const generatedId = useId();
  const {
    id: providedId, label, hint, error, className = "", required,
    "aria-describedby": externalDescription, ...inputProps
  } = props;
  const id = providedId ?? generatedId;
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const describedBy = [externalDescription, descriptionId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="vc-field">
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      <input
        {...inputProps}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={className}
      />
      {error ? <p className="vc-field-error" id={descriptionId} role="alert">{error}</p>
        : hint ? <p className="vc-field-hint" id={descriptionId}>{hint}</p> : null}
    </div>
  );
}
