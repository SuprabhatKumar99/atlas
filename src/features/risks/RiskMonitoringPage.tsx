import { useMemo, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import type { OperationalIncident, Severity } from '../../data/types';
import { AtlasLeafletMap } from '../../components/maps/AtlasLeafletMap';
import { formatCurrency, PageHeader, StatusLabel } from '../../components/ui/Primitives';

export function RiskMonitoringPage() {
  const incidents = useAtlasStore((s) => s.incidents);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const acknowledgeIncident = useAtlasStore((s) => s.acknowledgeIncident);
  const resolveIncident = useAtlasStore((s) => s.resolveIncident);
  const openShipmentDrawer = useAtlasStore((s) => s.openShipmentDrawer);

  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All');
  const [showResolved, setShowResolved] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(incidents[0]?.id ?? 'INC-2026-001');

  const filtered = useMemo(
    () =>
      incidents.filter(
        (inc) =>
          (showResolved || !inc.resolved) &&
          (severityFilter === 'All' || inc.severity === severityFilter)
      ),
    [incidents, severityFilter, showResolved]
  );

  const selected: OperationalIncident | undefined = useMemo(
    () => filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? incidents[0],
    [filtered, selectedId, incidents]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="INTELLIGENCE & RISK · SIMULATED DISRUPTION MONITOR"
        title="Risk & Disruption Monitoring"
        description="Monitor simulated weather fronts, port congestion, customs holds, and supplier alerts with structured mitigation playbooks."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                  severityFilter === sev
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {sev}
              </button>
            ))}
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] ml-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showResolved}
                onChange={(e) => setShowResolved(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              Show Resolved
            </label>
          </div>
        }
      />

      {/* Global Risk Map */}
      <AtlasLeafletMap
        warehouses={warehouses}
        incidents={filtered}
        onSelectIncident={(id) => setSelectedId(id)}
        heightClass="h-[360px]"
        ariaLabel="Global supply chain risk and disruption map"
      />

      {/* Incident List + Mitigation Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] max-h-[520px] overflow-y-auto">
          {filtered.map((inc) => (
            <button
              key={inc.id}
              type="button"
              onClick={() => setSelectedId(inc.id)}
              className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                selected?.id === inc.id ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-secondary)]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[var(--text-muted)]">
                  {inc.id} · {inc.category} · {inc.location}
                </span>
                <div className="flex items-center gap-2">
                  {inc.resolved && <span className="text-[var(--status-success)]">Resolved</span>}
                  {!inc.resolved && inc.acknowledged && <span className="text-[var(--accent-primary)]">Acknowledged</span>}
                  <StatusLabel status={inc.severity} />
                </div>
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">{inc.title}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                +{inc.estimatedDelayHours}h est. delay · {formatCurrency(inc.estimatedCostImpactUsd)} exposure · {inc.affectedShipmentIds.length} shipments
              </p>
            </button>
          ))}
        </div>

        {selected && (
          <div className="xl:col-span-5 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="pb-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--text-muted)]">{selected.id} · SIMULATED INCIDENT</span>
                <StatusLabel status={selected.severity} />
              </div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-1">
                {selected.title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {selected.location} ({selected.region}) · {selected.category}
              </p>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{selected.description}</p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                <p className="text-[var(--text-muted)]">Estimated Delay</p>
                <p className="font-mono text-base font-semibold tabular-nums text-[var(--status-warning)] mt-0.5">
                  +{selected.estimatedDelayHours} hours
                </p>
              </div>
              <div className="p-3 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                <p className="text-[var(--text-muted)]">Estimated Impact</p>
                <p className="font-mono text-base font-semibold tabular-nums text-[var(--status-critical)] mt-0.5">
                  {formatCurrency(selected.estimatedCostImpactUsd)}
                </p>
              </div>
            </div>

            <div className="p-4 rounded border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/5 space-y-1.5 text-xs">
              <p className="font-semibold text-[var(--accent-primary)]">Recommended Mitigation Playbook</p>
              <p className="text-[var(--text-primary)] leading-relaxed">{selected.mitigationStrategy}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-[var(--text-primary)] mb-2">Affected Shipments</p>
              <div className="flex flex-wrap gap-2">
                {selected.affectedShipmentIds.map((shId) => (
                  <button
                    key={shId}
                    type="button"
                    onClick={() => openShipmentDrawer(shId)}
                    className="px-2.5 py-1 text-xs font-mono rounded border border-[var(--border-strong)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    {shId}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                disabled={selected.acknowledged}
                onClick={() => acknowledgeIncident(selected.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] disabled:opacity-45 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {selected.acknowledged ? 'Acknowledged' : 'Acknowledge Alert'}
              </button>
              <button
                type="button"
                disabled={selected.resolved}
                onClick={() => resolveIncident(selected.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] disabled:opacity-45 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {selected.resolved ? 'Resolved' : 'Mark Resolved'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
