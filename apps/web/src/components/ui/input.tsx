import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function Input({ label, error, id, ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <label className={`ui-field${error ? " ui-field-error" : ""}`} htmlFor={inputId}>
      <span>{label}</span>
      <input aria-describedby={error ? `${inputId}-error` : undefined} aria-invalid={Boolean(error)} id={inputId} {...props} />
      {error ? <small id={`${inputId}-error`}>{error}</small> : null}
    </label>
  );
}
