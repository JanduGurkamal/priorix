"use client";

import { motion } from "framer-motion";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <motion.div
        className="h-10 w-10 rounded-full border-2 border-violet-500/30 border-t-violet-500"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      <p className="mt-4 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
