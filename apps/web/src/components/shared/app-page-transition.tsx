"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";

const EASE_ARCHITECTURAL = [0.22, 1, 0.36, 1] as const;

export function AppPageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE_ARCHITECTURAL }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
