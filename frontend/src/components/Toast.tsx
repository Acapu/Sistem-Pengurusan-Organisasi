import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToastStore, type Toast, type ToastType } from '../store/toastStore';

const CONFIG: Record<
  ToastType,
  { Icon: React.ElementType; bg: string; border: string; iconCls: string; titleCls: string }
> = {
  success: {
    Icon: CheckCircle2,
    bg: 'bg-green-50',
    border: 'border-green-200',
    iconCls: 'text-green-600',
    titleCls: 'text-green-900',
  },
  error: {
    Icon: XCircle,
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconCls: 'text-red-600',
    titleCls: 'text-red-900',
  },
  warning: {
    Icon: AlertTriangle,
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    iconCls: 'text-yellow-600',
    titleCls: 'text-yellow-900',
  },
  info: {
    Icon: Info,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    iconCls: 'text-blue-600',
    titleCls: 'text-blue-900',
  },
};

function ToastItem({ toast }: { toast: Toast }) {
  const remove = useToastStore((s) => s.remove);
  const { Icon, bg, border, iconCls, titleCls } = CONFIG[toast.type];
  const duration = toast.duration ?? 4000;

  useEffect(() => {
    const timer = setTimeout(() => remove(toast.id), duration);
    return () => clearTimeout(timer);
  }, [toast.id, duration, remove]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 72, scale: 0.92 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 72, scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 340, damping: 30 }}
      className={`flex items-start gap-3 w-80 px-4 py-3.5 rounded-2xl border shadow-medium ${bg} ${border}`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconCls}`} aria-hidden="true" />

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold leading-snug ${titleCls}`}>{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">{toast.message}</p>
        )}
      </div>

      <button
        onClick={() => remove(toast.id)}
        className="shrink-0 p-0.5 rounded-lg hover:bg-black/10 transition-colors mt-0.5"
        aria-label="Tutup notifikasi"
      >
        <X size={14} className="text-neutral-500" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export const Toaster = () => {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none"
      aria-label="Kawasan notifikasi"
      aria-live="polite"
    >
      <AnimatePresence mode="sync">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
