"use client";

import { useId, useState, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function AuthField({
  label,
  placeholder,
  activePlaceholder,
  value,
  onChange,
  type = "text",
  id,
  name,
  autoComplete,
  inputMode,
  pattern,
  required,
  minLength,
  maxLength,
  icon,
  trailing,
  error,
  hint,
  disabled,
  onBlur,
}: {
  label: string;
  placeholder: string;
  activePlaceholder?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  id?: string;
  name?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  icon?: ReactNode;
  trailing?: ReactNode;
  error?: string;
  hint?: string;
  disabled?: boolean;
  onBlur?: () => void;
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const messageId = `${fieldId}-message`;
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;
  const invalid = Boolean(error);

  return (
    <div className="auth-field" data-state={invalid ? "invalid" : focused ? "focused" : "idle"}>
      <div
        className={cn(
          "relative flex h-14 items-center gap-3 rounded-2xl border bg-background px-4 transition-[color,background-color,border-color,box-shadow,transform] duration-200",
          invalid
            ? "border-destructive/60 shadow-[0_0_0_3px_hsl(var(--destructive)/0.1)]"
            : focused
              ? "-translate-y-px border-[#D2223D] shadow-[0_8px_24px_-12px_rgba(210,34,61,0.45),0_0_0_3px_rgba(210,34,61,0.1)]"
              : "border-border hover:border-[#D2223D]/30",
          disabled && "cursor-not-allowed opacity-55",
        )}
      >
        {icon ? (
          <span className={cn("flex shrink-0 transition-colors duration-200", invalid ? "text-destructive" : focused ? "text-[#D2223D]" : "text-muted-foreground")}>
            {icon}
          </span>
        ) : null}
        <label
          htmlFor={fieldId}
          className={cn(
            "pointer-events-none absolute top-0 -translate-y-1/2 bg-background px-1.5 text-[11px] font-semibold transition-colors duration-200",
            invalid ? "text-destructive" : floated ? "text-[#D2223D]" : "text-muted-foreground opacity-0",
            icon ? "left-12" : "left-4",
          )}
        >
          {label}
        </label>
        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={floated ? activePlaceholder ?? placeholder : placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          pattern={pattern}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed"
        />
        {trailing ? <div className="-mr-2 flex shrink-0 items-center">{trailing}</div> : null}
      </div>
      <div className="auth-field-message" data-visible={error || hint ? "true" : "false"} aria-hidden={!(error || hint)}>
        <p
          id={messageId}
          className={cn("flex items-start gap-1.5 pt-1.5 text-[11px] leading-relaxed", invalid ? "text-destructive" : "text-muted-foreground")}
        >
          {invalid ? <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
          {error || hint}
        </p>
      </div>
    </div>
  );
}
