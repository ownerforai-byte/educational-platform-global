import { ArrowRight, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AuthSubmitButton({
  loading = false,
  loadingText = "Please wait…",
  icon,
  children,
  className,
  disabled,
  ...props
}: Omit<ButtonProps, "children" | "asChild"> & {
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "auth-submit group relative h-[52px] w-full overflow-hidden rounded-full bg-[#D2223D] text-[15px] font-bold text-white shadow-lg shadow-[#D2223D]/20 hover:bg-[#B81C33]",
        className,
      )}
    >
      <span className="auth-submit-shine" aria-hidden="true" />
      <span className="relative flex items-center justify-center gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
        <span className="auth-submit-label" key={loading ? "loading" : "idle"}>
          {loading ? loadingText : children}
        </span>
        {!loading ? (
          <ArrowRight className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        ) : null}
      </span>
    </Button>
  );
}
