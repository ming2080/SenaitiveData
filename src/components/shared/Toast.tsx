import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

interface ToastItem {
  id: string;
  title: string;
  detail?: string;
  type: ToastType;
}

interface ToastContextValue {
  pushToast: (title: string, type?: ToastType, detail?: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ pushToast: () => {} });

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((title: string, type: ToastType = 'success', detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-4), { id, title, detail, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const remove = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => {
          const icon =
            t.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : t.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            ) : t.type === 'error' ? (
              <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            );
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-3.5 py-3 shadow-lg shadow-slate-900/10 animate-fade-up"
            >
              {icon}
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-slate-900 leading-snug">{t.title}</p>
                {t.detail && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{t.detail}</p>}
              </div>
              <button
                onClick={() => remove(t.id)}
                className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
