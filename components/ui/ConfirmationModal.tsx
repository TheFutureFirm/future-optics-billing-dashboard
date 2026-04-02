"use client";

import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { IconAlertTriangle, IconLoader3, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
}: ConfirmationModalProps) {
  const variantStyles = {
    danger: {
      icon: "bg-red-500/10",
      iconColor: "text-red-500",
      button: "bg-red-500 hover:bg-red-600 text-white shadow-red-500/20",
    },
    warning: {
      icon: "bg-amber-500/10",
      iconColor: "text-amber-500",
      button: "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20",
    },
    default: {
      icon: "bg-primary/10",
      iconColor: "text-primary",
      button: "bg-primary hover:bg-primary/90 text-white shadow-primary/20",
    },
  };

  const styles = variantStyles[variant];

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-100" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-background/60 backdrop-blur-md transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden bg-card/80 backdrop-blur-3xl rounded-4xl w-full max-w-md shadow-md text-left border border-white/10 transition-all">
                {/* Header */}
                <div className="p-8 flex items-start justify-between">
                  <div className="flex items-center gap-5">
                    <div
                      className={cn(
                        "p-3 rounded-2xl border border-border/60",
                        styles.icon,
                      )}
                    >
                      <IconAlertTriangle
                        className={cn("w-5 h-5", styles.iconColor)}
                      />
                    </div>
                    <div>
                      <Dialog.Title
                        as="h3"
                        className="text-xl font-medium text-foreground uppercase tracking-wide"
                      >
                        {title}
                      </Dialog.Title>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    disabled={isLoading}
                    className="px-2.5 py-2 rounded-xl hover:bg-white/5 transition-all disabled:opacity-50 cursor-pointer border border-transparent hover:border-white/10"
                  >
                    <IconX className="w-5 h-5 text-foreground/40" />
                  </button>
                </div>

                {/* Body */}
                <div className="px-8 pb-8">
                  <div className="text-[15px] text-foreground/70 leading-relaxed mb-8">
                    <p>{message}</p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isLoading}
                      className="flex-1 h-10 rounded-2xl border border-white/10 bg-white/5 text-foreground font-medium hover:bg-white/10 transition-all disabled:opacity-50 cursor-pointer uppercase tracking-wider text-xs"
                    >
                      {cancelLabel}
                    </button>
                    <button
                      type="button"
                      onClick={onConfirm}
                      disabled={isLoading}
                      className={cn(
                        "flex-1 h-10 rounded-2xl font-medium transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider text-xs",
                        styles.button,
                        isLoading ? "opacity-60 cursor-not-allowed" : "",
                      )}
                    >
                      {isLoading ? (
                        <IconLoader3 className="w-5 h-5 animate-spin" />
                      ) : (
                        confirmLabel
                      )}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
