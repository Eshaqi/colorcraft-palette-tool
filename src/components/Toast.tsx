import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ToastContext, type ToastKind } from './ToastContext.tsx';

interface ToastState {
  id: number;
  message: string;
  kind: ToastKind;
}

export function ToastProvide({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, kind });
    timer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const dot =
    toast?.kind === 'success'
      ? 'bg-emerald-400'
      : toast?.kind === 'error'
        ? 'bg-error-400'
        : 'bg-sky-400';

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      >
        {toast && (
          <div
            key={toast.id}
            className="toast-in flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm font-medium text-bg shadow-lg"
          >
            <span className={`size-2 rounded-full ${dot}`} />
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
