// Toast Notification System

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X, Star, Zap } from 'lucide-react';
import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { cn } from '../../../core/utils/helpers';

type ToastType = 'success' | 'error' | 'info' | 'achievement' | 'xp';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { ...toast, id }]);

    const duration = toast.duration ?? 5000;
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const iconMap = {
    success: <CheckCircle className="text-accent-emerald" size={20} />,
    error: <AlertCircle className="text-accent-crimson" size={20} />,
    info: <Info className="text-accent-blue" size={20} />,
    achievement: <Star className="text-accent-gold" size={20} />,
    xp: <Zap className="text-accent-cyan" size={20} />,
  };

  const bgColorMap = {
    success: 'border-accent-emerald/30',
    error: 'border-accent-crimson/30',
    info: 'border-accent-blue/30',
    achievement: 'border-accent-gold/30 bg-accent-gold/10',
    xp: 'border-accent-cyan/30',
  };

  return (
    <motion.div
      className={cn(
        'glass p-4 rounded-xl border shadow-glass',
        bgColorMap[toast.type]
      )}
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-start gap-3">
        {iconMap[toast.type]}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-text-primary">{toast.title}</p>
          {toast.message && (
            <p className="text-sm text-text-secondary mt-0.5">{toast.message}</p>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-text-muted hover:text-text-primary transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </motion.div>
  );
}

export function showAchievementUnlock(achievement: { name: string }, xp: number) {
  const { addToast } = useToast();
  addToast({
    type: 'achievement',
    title: `Achievement Unlocked: ${achievement.name}`,
    message: `+${xp} XP earned`,
    duration: 6000,
  });
}

export function showXpEarned(amount: number, activity: string) {
  const { addToast } = useToast();
  addToast({
    type: 'xp',
    title: `+${amount} XP`,
    message: activity,
    duration: 3000,
  });
}
