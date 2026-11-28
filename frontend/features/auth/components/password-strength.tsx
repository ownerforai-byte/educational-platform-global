import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { met: password.length >= 8, label: "8+ characters" },
    { met: /[a-z]/.test(password) && /[A-Z]/.test(password), label: "Upper & lowercase" },
    { met: /\d/.test(password) && /[^a-zA-Z0-9]/.test(password), label: "Number & symbol" },
  ];
  const score = checks.filter((check) => check.met).length;
  const label = !password ? "Not entered" : score <= 1 ? "Weak" : score === 2 ? "Good" : "Strong";

  return (
    <div
      className={cn("password-strength", password && "is-visible")}
      aria-hidden={!password}
      aria-live="polite"
    >
      <div className="overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-300",
                  index < score
                    ? score === 3
                      ? "bg-emerald-500"
                      : score === 2
                        ? "bg-amber-500"
                        : "bg-destructive"
                    : "bg-border",
                )}
              />
            ))}
          </div>
          <span className="w-16 text-right text-[11px] font-semibold text-muted-foreground">{label}</span>
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1" aria-label="Password requirements">
          {checks.map((check) => (
            <li
              key={check.label}
              className={cn(
                "flex items-center gap-1 text-[10px] transition-colors",
                check.met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
              )}
            >
              <Check className={cn("h-3 w-3", !check.met && "opacity-30")} aria-hidden="true" />
              <span className="sr-only">{check.met ? "Met" : "Not met"}: </span>
              {check.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
