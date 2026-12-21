"use client";

import { useState } from "react";
import { Bell, X } from "lucide-react";

interface EnableNotificationsModalProps {
  open: boolean;
  onClose: () => void;
  onPermissionChange?: (permission: NotificationPermission) => void;
}

export function EnableNotificationsModal({
  open,
  onClose,
  onPermissionChange,
}: EnableNotificationsModalProps) {
  const [requesting, setRequesting] = useState(false);
  const [deniedHint, setDeniedHint] = useState(false);

  if (!open) return null;

  const isDenied =
    deniedHint ||
    (typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "denied");

  const handleEnable = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      onClose();
      return;
    }
    if (Notification.permission === "denied") {
      setDeniedHint(true);
      return;
    }
    setRequesting(true);
    try {
      const result = await Notification.requestPermission();
      onPermissionChange?.(result);
      if (result === "granted") {
        onClose();
      } else if (result === "denied") {
        setDeniedHint(true);
      }
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enable-notifications-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-card border border-border p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-muted sm:hidden" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0E7490]/10 text-[#0E7490]">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="enable-notifications-title" className="text-lg font-bold text-foreground">
              Enable Notifications
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {isDenied
            ? "Notifications are disabled in your browser. Click the lock/site-settings icon in your address bar to allow notifications for this platform."
            : "Notifications are disabled. Turn them on to receive study streak reminders, quiz updates, and important announcements."}
        </p>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-muted/60 px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition"
          >
            Not Now
          </button>
          <button
            type="button"
            onClick={handleEnable}
            disabled={requesting}
            className="flex-1 rounded-xl bg-[#0E7490] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#095873] disabled:opacity-60 transition"
          >
            {isDenied ? "Got It" : requesting ? "Requesting…" : "Enable"}
          </button>
        </div>
      </div>
    </div>
  );
}
