import { create } from 'zustand';
import { createId } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastData {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  /** Auto-dismiss delay in ms; 0 keeps the toast until dismissed manually. */
  duration: number;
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

/**
 * Imperative toast API usable anywhere — including outside React (mutation
 * callbacks, error handlers) — since it reads the store directly.
 */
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
