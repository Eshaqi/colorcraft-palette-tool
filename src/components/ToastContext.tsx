import { createContext } from 'react';

export type ToastKind = 'success' | 'info' | 'error';

export const ToastContext = createContext<
  (message: string, kind?: ToastKind) => void
>(() => {});
