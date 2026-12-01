import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { ToastMessage, PageProps } from '@/types';

interface ToastContextType {
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const duration = toast.duration ?? 5000;

    setToasts((prev) => {
      // Cegah duplikasi toast yang identik (tipe, judul, dan pesan sama persis) yang sedang aktif
      const isDuplicate = prev.some(
        (existing) =>
          existing.type === toast.type &&
          existing.title === toast.title &&
          existing.message === toast.message
      );

      if (isDuplicate) {
        return prev;
      }

      return [...prev, { ...toast, id }];
    });

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const success = useCallback((message: string, title?: string) => {
    addToast({ type: 'success', message, title });
  }, [addToast]);

  const error = useCallback((message: string, title?: string) => {
    addToast({ type: 'error', message, title, duration: 8000 });
  }, [addToast]);

  const warning = useCallback((message: string, title?: string) => {
    addToast({ type: 'warning', message, title });
  }, [addToast]);

  const info = useCallback((message: string, title?: string) => {
    addToast({ type: 'info', message, title });
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
      {children}
    </ToastContext.Provider>
  );
};

/**
 * Komponen watcher untuk mendengarkan flash message dari Inertia.
 * Dilengkapi pengaman ref untuk mencegah pemicuan ganda akibat React StrictMode.
 */
export const ToastFlashListener: React.FC = () => {
  const { props } = usePage<PageProps>();
  const { addToast } = useToast();
  const lastProcessedRef = useRef<string | null>(null);

  useEffect(() => {
    if (props.flash?.toast) {
      const flash = props.flash.toast;
      const signature = `${flash.type}:${flash.title ?? ''}:${flash.message}`;

      // Cegah pemicuan ganda pada mounting yang sama
      if (lastProcessedRef.current === signature) {
        return;
      }

      lastProcessedRef.current = signature;
      addToast({
        type: flash.type,
        title: flash.title,
        message: flash.message,
      });
    } else {
      lastProcessedRef.current = null;
    }
  }, [props.flash?.toast, addToast]);

  return null;
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
