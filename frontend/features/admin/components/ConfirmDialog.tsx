"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
  onConfirm: () => Promise<void> | void;
  children: React.ReactNode;
}

/**
 * Reusable confirmation dialog for destructive operations
 *
 * Usage:
 * ```tsx
 * <ConfirmDialog
 *   title="Kill Switch?"
 *   description="This will immediately disable the feature"
 *   isDangerous
 *   onConfirm={() => handleKillSwitch(flagId)}
 * >
 *   <button>Kill Switch</button>
 * </ConfirmDialog>
 * ```
 */
export function ConfirmDialog({
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDangerous = false,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <div onClick={() => setIsOpen(true)}>{children}</div>

      {/* Modal Backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          {/* Modal Content */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              {isDangerous && (
                <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
              )}
              <div>
                <h2 className="text-xl font-semibold text-white">{title}</h2>
              </div>
            </div>

            {/* Description */}
            <p className="text-slate-300 mb-6">{description}</p>

            {/* Actions */}
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                onClick={handleConfirm}
                disabled={isLoading}
                className={`px-4 py-2 rounded-lg transition-colors disabled:opacity-50 font-medium ${
                  isDangerous
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                {isLoading ? "Processing..." : confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
