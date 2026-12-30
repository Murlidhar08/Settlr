"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { EASE_OUT } from "@/lib/animations";

export function LayoutTransitions({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="flex-1 flex flex-col w-full"
    >
      {children}
    </motion.div>
  );
}
