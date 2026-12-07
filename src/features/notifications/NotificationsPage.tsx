import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, ArrowRight } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import type { NotificationItem } from '../../data/types';
import { EmptyState, PageHeader, StatusLabel } from '../../components/ui/Primitives';

export function NotificationsPage() {
  const notifications = useAtlasStore((s) => s.notifications);
  const markNotificationRead = useAtlasStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAtlasStore((s) => s.markAllNotificationsRead);

  const [category, setCategory] = useState<NotificationItem['category'] | 'All'>('All');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const filtered = useMemo(
    () =>
      notifications.filter(
        (n) => (category === 'All' || n.category === category) && (!unreadOnly || !n.read)
      ),
    [notifications, category, unreadOnly]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="WORKSPACE · ALERTS & LOGS"
        title="Notifications Center"
        description="Centralized operational alerts across corridor disruptions, warehouse capacity, inventory thresholds, and fleet diagnostics."
        actions={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All Read
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Disruption', 'Shipment', 'Inventory', 'Fleet', 'System'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                category === cat
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="accent-[var(--accent-primary)]"
          />
          Unread only
        </label>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="All clear"
          description="No notifications match your current filter settings."
          actionLabel="Show All Notifications"
          onAction={() => {
            setCategory('All');
            setUnreadOnly(false);
          }}
        />
      ) : (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                n.read ? 'opacity-75' : 'bg-[var(--bg-elevated)]/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-[var(--text-muted)]">{n.category}</span>
                  <span aria-hidden="true">·</span>
                  <StatusLabel status={n.severity} />
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--text-muted)]">{n.timestamp}</span>
                  {!n.read && <span className="text-[var(--accent-primary)]">· Unread</span>}
                </div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">{n.title}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{n.message}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
                <Link
                  to={n.linkTo}
                  onClick={() => markNotificationRead(n.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
                >
                  Inspect
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
