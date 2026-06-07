"use client";

import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Constrains page content to a readable max width and applies a smooth
 * enter/exit transition keyed to the route so navigation feels fluid.
 */
export function PageWrapper({ children, className }: PageWrapperProps) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        id="main-content"
        layoutId="page-content"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "relative z-10 mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8",
          // leave room for the mobile bottom nav
          "pb-24 md:pb-8",
          className,
        )}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}
