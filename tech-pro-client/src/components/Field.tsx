import { useState, type InputHTMLAttributes } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
}

export function Field({ label, error, hint, optional, id, type, ...rest }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputId = id ?? rest.name ?? label;
  const messageId = `${inputId}-message`;

  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={inputId}>
        {label}
        {optional && <span className="optional">Optional</span>}
      </label>

      <div className="control">
        <input
          id={inputId}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        />
        {isPassword && (
          <button type="button" className="toggle" onClick={() => setVisible((v) => !v)}>
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>

      {error ? (
        <p className="field-error" id={messageId}>
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint" id={messageId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
