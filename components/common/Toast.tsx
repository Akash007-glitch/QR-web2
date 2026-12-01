import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  blur,
  ReducedMotionConfig,
  scale,
  spring,
  transition as motionTransition,
  useTempoTransition,
} from '@animate-ui/react/utils/motion';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const ToastItem: React.FC<{
  toast: Toast;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  const enter = useTempoTransition(spring.toast);
  const leave = useTempoTransition(motionTransition.dismiss);

  return (
    <motion.li
      layout="position"
      initial={{
        opacity: 0,
        y: '-100%',
        scale: scale.toast,
        filter: blur.surface,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        transition: enter,
      }}
      exit={{
        opacity: 0,
        scale: scale.toast,
        filter: blur.surface,
        pointerEvents: 'none',
        transition: leave,
      }}
      transition={enter}
      style={{ originY: 0 }}
      className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl shadow-xl backdrop-blur-md border transition-colors ${
        toast.type === 'success'
          ? 'bg-stone-900/95 text-white border-amber-500/30 shadow-amber-950/20'
          : toast.type === 'error'
          ? 'bg-rose-950/95 text-rose-100 border-rose-500/30 shadow-rose-950/20'
          : 'bg-stone-900/95 text-stone-100 border-stone-700/40 shadow-stone-950/20'
      }`}
    >
      <div className="flex items-center gap-3">
        {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />}
        {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
        {toast.type === 'info' && <Info className="w-5 h-5 text-sky-400 shrink-0" />}
        <p className="text-sm font-semibold">{toast.message}</p>
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-stone-400 hover:text-white transition-colors p-1 rounded-lg"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.li>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `toast-${++nextId.current}`;
    setToasts(prev => [...prev.slice(-1), { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2600);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ReducedMotionConfig>
        <ol
          className="fixed top-20 right-4 sm:right-6 z-[100] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 sm:px-0 list-none m-0"
          aria-live="polite"
        >
          <AnimatePresence initial={false}>
            {toasts.map(toast => (
              <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
            ))}
          </AnimatePresence>
        </ol>
      </ReducedMotionConfig>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    // Graceful fallback if used outside provider
    return {
      showToast: (msg: string) => console.log(msg),
    };
  }
  return context;
};
