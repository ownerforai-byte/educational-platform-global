"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

function initialsFrom(name: string | null | undefined): string {
  const source = (name ?? "").trim() || "?";
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ProfileCover({
  url,
  className,
  sizes = "(max-width: 768px) 100vw, 768px",
  priority = false,
}: {
  url: string | null | undefined;
  className?: string;
  sizes?: string;
  /** When true, load immediately (hero cover only). */
  priority?: boolean;
}) {
  // The URL that failed is remembered instead of resetting state in an effect:
  // a new URL is automatically "not failed" again.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(url) && failedUrl !== url;

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        // Branded fallback when no cover is set: a soft primary→violet wash
        // instead of a flat muted band.
        showImage
          ? "bg-muted"
          : "bg-gradient-to-br from-primary/25 via-primary/10 to-violet-500/20",
        className,
      )}
    >
      {showImage ? (
        // Media URLs are R2 / /api/profile/media — not the Next image optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url!}
          alt=""
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "low"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailedUrl(url ?? null)}
        />
      ) : null}
    </div>
  );
}

export function ProfileAvatar({
  url,
  name,
  className,
  textClassName,
  sizes = "96px",
  priority = false,
}: {
  url: string | null | undefined;
  name: string;
  className?: string;
  textClassName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(url) && failedUrl !== url;

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden text-primary",
        // Solid branded tile for initials; real images sit on the plain muted base.
        showImage ? "bg-muted" : "bg-gradient-to-br from-primary/20 to-violet-500/15 ring-1 ring-inset ring-primary/10",
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url!}
          alt={name}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "low"}
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(url ?? null)}
        />
      ) : (
        <span className={cn("font-extrabold", textClassName)}>{initialsFrom(name)}</span>
      )}
    </div>
  );
}
