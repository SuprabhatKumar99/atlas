import { X, CheckCircle2, AlertTriangle, Info, AlertOctagon } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';

export function ToastContainer() {
  const toasts = useAtlasStore((s) => s.toasts);
  const dismissToast = useAtlasStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 w-[340px] max-w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((t) => {
        const Icon =
          t.tone === 'success'
            ? CheckCircle2
            : t.tone === 'warning'
            ? AlertTriangle
            : t.tone === 'error'
            ? AlertOctagon
            : Info;
        const accent =
          t.tone === 'success'
            ? 'text-[var(--status-success)]'
            : t.tone === 'warning'
            ? 'text-[var(--status-warning)]'
            : t.tone === 'error'
            ? 'text-[var(--status-critical)]'
            : 'text-[var(--accent-primary)]';

        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-lg"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${accent}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--text-primary)]">{t.title}</p>
              {t.description && (
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
