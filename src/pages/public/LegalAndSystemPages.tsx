import { Link } from 'react-router-dom';
import { CheckCircle2, Wrench, Compass } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';

function LegalShell({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-[860px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="space-y-2 pb-6 border-b border-[var(--border-subtle)]">
        <p className="text-xs font-mono text-[var(--accent-primary)]">{kicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">{title}</h1>
        <p className="text-xs font-mono text-[var(--status-warning)]">
          DEMONSTRATION NOTICE: This document is illustrative placeholder governance text for portfolio showcase purposes and is not production legal counsel.
        </p>
      </div>
      <div className="space-y-6 text-sm text-[var(--text-secondary)] leading-relaxed">{children}</div>
    </div>
  );
}

export function PrivacyPage() {
  const cookiePrefs = useAtlasStore((s) => s.cookiePrefs);
  const updateCookiePrefs = useAtlasStore((s) => s.updateCookiePrefs);
  const pushToast = useAtlasStore((s) => s.pushToast);

  return (
    <LegalShell kicker="PRIVACY & COOKIE PREFERENCES (DEMO)" title="Privacy Policy & Local Storage Governance">
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">1. Frontend-Only Architecture</h2>
        <p>
          ATLAS operates entirely inside your browser without transmitting form inputs, shipment edits, or preferences to an external backend server. All demonstration data is seeded deterministically in client memory.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">2. Local Persistence</h2>
        <p>
          Selected light/dark theme modes, newly created demonstration shipments, inventory stock adjustments, and Kanban order changes are stored exclusively in browser localStorage and can be erased at any time from Settings.
        </p>
      </section>

      {/* Interactive Cookie Preferences Panel */}
      <section className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Cookie & Storage Preferences</h2>
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)]">
            <div>
              <p className="font-medium text-[var(--text-primary)]">Essential Workspace Storage</p>
              <p className="text-[var(--text-muted)]">Required to persist theme and demo state locally.</p>
            </div>
            <span className="font-mono text-[var(--accent-primary)]">Always Active</span>
          </div>
          <label className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)] cursor-pointer">
            <div>
              <p className="font-medium text-[var(--text-primary)]">UI Preferences</p>
              <p className="text-[var(--text-muted)]">Remembers table density and filter selections.</p>
            </div>
            <input
              type="checkbox"
              checked={cookiePrefs.preferences}
              onChange={(e) => updateCookiePrefs({ preferences: e.target.checked })}
              className="accent-[var(--accent-primary)] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <div>
              <p className="font-medium text-[var(--text-primary)]">Simulated Telemetry Diagnostics</p>
              <p className="text-[var(--text-muted)]">Controls local demonstration metric preferences.</p>
            </div>
            <input
              type="checkbox"
              checked={cookiePrefs.analytics}
              onChange={(e) => updateCookiePrefs({ analytics: e.target.checked })}
              className="accent-[var(--accent-primary)] w-4 h-4"
            />
          </label>
        </div>
        <button
          type="button"
          onClick={() => pushToast({ title: 'Cookie preferences saved locally', tone: 'success' })}
          className="px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
        >
          Save Preferences
        </button>
      </section>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell kicker="TERMS OF SERVICE (DEMO)" title="Terms of Use — Demonstration Showcase">
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">1. Illustrative Demonstration Data</h2>
        <p>
          All shipment tracking numbers, carrier routes, warehouse utilization figures, supplier scores, financial pricing tiers, and risk advisories displayed in ATLAS are synthetically generated for evaluation and showcase purposes.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">2. Route Planning Disclaimer</h2>
        <p>
          Route optimization estimates (transit duration, distance, cost, and CO2 output) are calculated deterministically on the frontend and must not be used for live maritime, aviation, rail, or highway navigation.
        </p>
      </section>
    </LegalShell>
  );
}

export function AccessibilityPage() {
  return (
    <LegalShell kicker="ACCESSIBILITY STATEMENT" title="WCAG 2.2 AA Commitment">
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Design & Keyboard Accessibility</h2>
        <p>
          ATLAS is engineered targeting WCAG 2.2 Level AA accessibility: semantic landmarks, keyboard-operable navigation and command palette (Ctrl+K / Cmd+K), visible focus indicators, tabular numeral discipline, non-color-only state labels, and full support for prefers-reduced-motion.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Dual-Theme Contrast</h2>
        <p>
          Both Dark and Light themes use paired surface and typography tokens calibrated for high-density readability across monitoring displays, laptops, and mobile devices.
        </p>
      </section>
    </LegalShell>
  );
}

export function SystemStatusPage() {
  const services = [
    { name: 'Geospatial Map Rendering Engine', status: 'Operational', uptime: '99.98%' },
    { name: 'Shipment Telemetry Simulation Bus', status: 'Operational', uptime: '99.95%' },
    { name: 'Warehouse Digital Twin Floor Plans', status: 'Operational', uptime: '100.0%' },
    { name: 'Deterministic Route & Carbon Calculator', status: 'Operational', uptime: '100.0%' },
    { name: 'Local Storage State Synchronization', status: 'Operational', uptime: '99.99%' },
  ];

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="p-6 rounded-md border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-[var(--status-success)] shrink-0" />
          <div>
            <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
              All Demonstration Modules Operational
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Simulated status board for ATLAS showcase environment · Checked locally
            </p>
          </div>
        </div>
        <span className="font-mono text-xs text-[var(--status-success)]">DEMO MODE</span>
      </div>

      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {services.map((s) => (
          <div key={s.name} className="px-5 py-4 flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-primary)]">{s.name}</span>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[var(--text-muted)] tabular-nums">{s.uptime} (illustrative)</span>
              <span className="font-medium text-[var(--status-success)]">{s.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MaintenancePage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <Wrench className="w-10 h-10 text-[var(--accent-primary)] mx-auto" />
      <p className="text-xs font-mono text-[var(--text-muted)]">SCHEDULED MAINTENANCE VIEW (DEMO)</p>
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
        Corridor telemetry upgrade window
      </h1>
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
        This preview screen demonstrates ATLAS scheduled maintenance messaging. The interactive operations workspace remains fully accessible right now.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link to="/app" className="px-5 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]">
          Enter Operations Workspace
        </Link>
        <Link to="/" className="px-5 py-2.5 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)]">
          Return Home
        </Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <Compass className="w-10 h-10 text-[var(--accent-primary)] mx-auto" />
      <p className="text-xs font-mono text-[var(--accent-primary)]">404 · COORDINATE NOT FOUND</p>
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
        This route does not exist on the ATLAS network
      </h1>
      <p className="text-sm text-[var(--text-secondary)]">
        Check the URL or jump directly to the Operations Command Center or Public Shipment Tracking.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link to="/" className="px-5 py-2.5 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)]">
          Public Home
        </Link>
        <Link to="/app" className="px-5 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]">
          Open Command Center
        </Link>
      </div>
    </div>
  );
}
