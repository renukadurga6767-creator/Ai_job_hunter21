import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingOverlay({ show, text = 'Processing...' }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/85 backdrop-blur-xl z-[300] flex items-center justify-center"
        >
          <div className="text-center flex flex-col items-center gap-5">
            <div className="w-11 h-11 border-[3px] border-border/40 border-t-primary rounded-full animate-spin" />
            <p className="text-muted-foreground text-sm">{text}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}