import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Info,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FeedbackTone = "error" | "success" | "info" | "warning";

const toneStyles: Record<FeedbackTone, string> = {
  error: "border-destructive/30 bg-destructive/10 text-destructive",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  info: "border-primary/30 bg-primary/10 text-primary",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

const toneIcons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
  warning: Clock3,
};

export function AuthFeedback({
  message,
  tone = "error",
  title,
  details,
  className,
}: {
  message?: ReactNode;
  tone?: FeedbackTone;
  title?: string;
  details?: string | null;
  className?: string;
}) {
  const visible = Boolean(message);
  const Icon = toneIcons[tone];

  return (
    <div
      className={cn("auth-feedback-wrap", visible && "is-visible", className)}
      data-tone={tone}
      data-visible={visible ? "true" : "false"}
      aria-hidden={!visible}
    >
      <div className="auth-feedback-clip">
        <div
          className={cn(
            "auth-feedback flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm",
            toneStyles[tone],
          )}
          role={visible ? (tone === "error" ? "alert" : "status") : undefined}
          aria-live={tone === "error" ? "assertive" : "polite"}
        >
          <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {title ? <p className="font-bold">{title}</p> : null}
            {message ? <div className={cn(title && "mt-0.5", "leading-relaxed")}>{message}</div> : null}
            {details ? (
              <p className="mt-1.5 break-words font-mono text-[10px] font-normal opacity-75">
                {details}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthResultCard({
  tone,
  title,
  children,
  icon,
}: {
  tone: FeedbackTone;
  title: string;
  children: ReactNode;
  icon?: ReactNode;
}) {
  const Icon = toneIcons[tone];
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      className={cn(
        "auth-result-card focus:outline-none rounded-3xl border p-6 text-center",
        toneStyles[tone],
      )}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-current/20 bg-background/60 shadow-sm">
        {icon ?? <Icon className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h2 className="text-base font-extrabold tracking-tight text-foreground">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}
