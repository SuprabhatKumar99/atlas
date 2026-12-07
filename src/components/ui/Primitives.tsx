import React, { useState } from 'react';
import { Ship } from 'lucide-react';
import type { Severity, ShipmentStatus } from '../../data/types';

export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
    if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function getShipmentStatusClass(status: ShipmentStatus | string): string {
  switch (status) {
    case 'Delivered':
    case 'Optimal':
    case 'In Stock':
    case 'Active':
    case 'Completed':
    case 'Low':
      return 'text-[var(--status-success)]';
    case 'In Transit':
    case 'Out for Delivery':
    case 'Scheduled':
    case 'Dispatched':
    case 'Submitted':
      return 'text-[var(--accent-primary)]';
    case 'At Customs':
    case 'Delayed':
    case 'Low Stock':
    case 'Overstock':
    case 'Near Capacity':
    case 'Moderate':
    case 'Elevated':
    case 'Medium':
    case 'Maintenance':
    case 'Idle':
      return 'text-[var(--status-warning)]';
    case 'Exception':
    case 'Critical Low':
    case 'Congested':
    case 'Critical':
    case 'High':
    case 'Alert':
      return 'text-[var(--status-critical)]';
    default:
      return 'text-[var(--text-secondary)]';
  }
}

export function StatusLabel({
  status,
  className = '',
}: {
  status: ShipmentStatus | Severity | string;
  className?: string;
}) {
  return (
    <span className={`text-xs font-medium tracking-tight whitespace-nowrap ${getShipmentStatusClass(status)} ${className}`}>
      {status}
    </span>
  );
}

interface AtlasImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function AtlasImage({ src, alt, className = '', fallbackTitle }: AtlasImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] overflow-hidden ${className}`}
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, var(--accent-primary) 0%, transparent 45%), radial-gradient(circle at 80% 80%, var(--accent-secondary) 0%, transparent 45%)',
          }}
        />
        <Ship className="w-7 h-7 mb-2 relative z-10 text-[var(--accent-primary)]" />
        <span className="text-xs font-mono relative z-10 px-4 text-center">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-5 border-b border-[var(--border-subtle)]">
      <div className="min-w-0">
        {kicker && (
          <p className="text-xs font-mono text-[var(--text-secondary)] mb-1">{kicker}</p>
        )}
        <h1 className="font-display text-2xl sm:text-[26px] font-semibold text-[var(--text-primary)] leading-tight text-balance">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-md">
      <p className="font-display text-base font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 text-xs font-medium rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
