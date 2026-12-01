import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { MotionConfig } from 'motion/react';
import { ToastProvider } from '@/hooks/useToast';
import '../css/app.css';

createInertiaApp({
  title: (title) => (title ? `${title} - SAPA Samsat Jatim` : 'SAPA Samsat Jatim'),
  resolve: (name) => {
    const pages = import.meta.glob('./pages/**/*.tsx', { eager: true });
    const page = pages[`./pages/${name}.tsx`];
    if (!page) {
      throw new Error(`Page not found: ./pages/${name}.tsx`);
    }
    return page;
  },
  setup({ el, App, props }) {
    const root = createRoot(el);
    root.render(
      <React.StrictMode>
        <MotionConfig reducedMotion="user">
          <ToastProvider>
            <App {...props} />
          </ToastProvider>
        </MotionConfig>
      </React.StrictMode>
    );
  },
  progress: {
    color: '#FBBF24',
    showSpinner: true,
  },
});
