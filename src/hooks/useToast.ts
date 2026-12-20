import { useContext } from 'react';

import { ToastContext } from '../components/ToastContext.tsx';

export const useToast = () => useContext(ToastContext);
