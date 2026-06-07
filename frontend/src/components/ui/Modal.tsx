"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  /** Footer actions row. */
  footer?: React.ReactNode;
  /** className override for the content panel. */
  className?: string;
  /** Hide the default close (X) button. */
  hideClose?: boolean;
}

/**
 * Accessible dialog built on Radix with a Framer Motion scale animation.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  hideClose = false,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 bg-bg-950/70 backdrop-blur-sm"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild forceMount>
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className={cn(
                  "glass fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg",
                  "-translate-x-1/2 -translate-y-1/2 rounded-2xl bg-glass-gradient p-6 shadow-glass",
                  "focus:outline-none",
                  className,
                )}
              >
                {(title || !hideClose) && (
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      {title && (
                        <Dialog.Title className="font-heading text-lg font-semibold">
                          {title}
                        </Dialog.Title>
                      )}
                      {description && (
                        <Dialog.Description className="text-sm text-[var(--text-secondary)]">
                          {description}
                        </Dialog.Description>
                      )}
                    </div>

                    {!hideClose && (
                      <Dialog.Close
                        aria-label="Close"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </Dialog.Close>
                    )}
                  </div>
                )}

                {children}

                {footer && (
                  <div className="mt-6 flex items-center justify-end gap-3">
                    {footer}
                  </div>
                )}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
