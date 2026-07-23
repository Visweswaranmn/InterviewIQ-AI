import { create } from 'zustand';
import { createId } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastData {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  duration: number; // ms before auto-dismiss; 0 = stays until dismissed
}

export interface ToastOptions {
  description?: string;
  duration?: number;
}

interface ToastStore {
  toasts: ToastData[];
  add: (toast: Omit<ToastData, 'id'>) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const DEFAULT_DURATION = 5000;

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (toast) => {
    const id = createId('toast');
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    return id;
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

function push(variant: ToastVariant, title: string, options?: ToastOptions) {
  return useToastStore.getState().add({
    variant,
    title,
    description: options?.description,
    duration: options?.duration ?? DEFAULT_DURATION,
  });
}

// Imperative toast API you can call from anywhere, React or not (mutation
// callbacks, error handlers) — it pokes the store directly.
export const toast = {
  success: (title: string, options?: ToastOptions) =>
    push('success', title, options),
  error: (title: string, options?: ToastOptions) =>
    push('error', title, options),
  info: (title: string, options?: ToastOptions) => push('info', title, options),
  warning: (title: string, options?: ToastOptions) =>
    push('warning', title, options),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
};
