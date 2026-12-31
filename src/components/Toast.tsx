import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          ) : t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#6B4F12] shrink-0" />
          );
        const bgClass =
          t.type === 'success'
            ? 'bg-white border-emerald-200 text-[#1F1A12]'
            : t.type === 'error'
            ? 'bg-white border-red-200 text-[#1F1A12]'
            : 'bg-white border-[#C59B27]/50 text-[#1F1A12]';

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 px-3.5 py-3 rounded-xl border shadow-lg text-sm leading-snug ${bgClass}`}
          >
            <span className="mt-0.5">{icon}</span>
            <p className="flex-1 text-[13px] font-medium">{t.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="text-[#645946] hover:text-[#1F1A12] p-0.5 rounded transition-colors"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
