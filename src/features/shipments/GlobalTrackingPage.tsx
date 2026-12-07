import { useMemo, useState } from 'react';
import { Search, GitBranch, AlertTriangle, MapPin, Clock, Package } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { AtlasLeafletMap } from '../../components/maps/AtlasLeafletMap';
import { StatusLabel } from '../../components/ui/Primitives';
import type { Region, TransportMode } from '../../data/types';

const MODES: (TransportMode | 'All')[] = ['All', 'Ocean', 'Air', 'Road', 'Rail'];
const REGIONS: (Region | 'All')[] = ['All', 'Europe', 'Asia-Pacific', 'North America', 'Middle East', 'Latin America'];

export function GlobalTrackingPage() {
  const shipments = useAtlasStore((s) => s.shipments);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const openXRayModal = useAtlasStore((s) => s.openXRayModal);

  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<TransportMode | 'All'>('All');
  const [region, setRegion] = useState<Region | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(shipments[0]?.id ?? 'ATL-2026-0001');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shipments.filter((s) => {
      const modeOk = mode === 'All' || s.mode === mode;
      const regOk = region === 'All' || s.origin.region === region || s.destination.region === region;
      const qOk =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.carrier.toLowerCase().includes(q) ||
        s.cargoType.toLowerCase().includes(q) ||
        s.origin.code.toLowerCase().includes(q) ||
        s.destination.code.toLowerCase().includes(q);
      return modeOk && regOk && qOk;
    });
  }, [shipments, query, mode, region]);

  const active = useMemo(
    () => filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? shipments[0],
    [filtered, selectedId, shipments]
  );

  return (
    <div className="space-y-4">
      {/* Top Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shipment ID, carrier, hub..."
              aria-label="Search shipments on tracking map"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            />
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Filter by mode">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                  mode === m
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="tracking-region" className="text-xs text-[var(--text-muted)]">Region:</label>
          <select
            id="tracking-region"
            value={region}
            onChange={(e) => setRegion(e.target.value as Region | 'All')}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums ml-2">
            {filtered.length} active
          </span>
        </div>
      </div>

      {/* Main Split: Selectable List + Fullscreen Map with Floating Info Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* Left Shipment Selector List */}
        <div className="xl:col-span-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col max-h-[680px] overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] text-xs font-mono text-[var(--text-muted)]">
            ACTIVE CONSIGNMENTS ({filtered.length})
          </div>
          <ul className="divide-y divide-[var(--border-subtle)] overflow-y-auto flex-1">
            {filtered.slice(0, 45).map((sh) => {
              const isSelected = active?.id === sh.id;
              return (
                <li key={sh.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(sh.id)}
                    className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-secondary)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-mono font-semibold ${isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
                        {sh.id}
                      </span>
                      <StatusLabel status={sh.status} />
                    </div>
                    <p className="text-xs text-[var(--text-primary)] mt-1">
                      {sh.origin.code} → {sh.destination.code} · <span className="text-[var(--text-secondary)]">{sh.mode}</span>
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{sh.cargoType}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Map + Floating Shipment Telemetry Panel */}
        <div className="xl:col-span-9 relative flex flex-col gap-4">
          <div className="relative">
            <AtlasLeafletMap
              shipments={filtered}
              warehouses={warehouses}
              selectedShipmentId={active?.id}
              onSelectShipment={(id) => setSelectedId(id)}
              heightClass="h-[520px] xl:h-[680px]"
              ariaLabel="Fullscreen global shipment tracking workspace"
            />

            {/* Floating Shipment Information Panel */}
            {active && (
              <div className="mt-4 xl:mt-0 xl:absolute xl:top-4 xl:left-4 xl:z-[410] xl:w-[360px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)]/96 backdrop-blur-md p-4 shadow-xl space-y-3.5">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div>
                    <p className="font-mono text-xs text-[var(--accent-primary)] font-semibold">{active.id}</p>
                    <h2 className="font-display text-base font-semibold text-[var(--text-primary)] mt-0.5">
                      {active.origin.name} → {active.destination.name}
                    </h2>
                  </div>
                  <StatusLabel status={active.status} />
                </div>

                {active.weatherAlert && (
                  <div className="flex items-start gap-2 p-2.5 rounded bg-[var(--status-warning)]/10 border border-[var(--status-warning)]/35 text-[11px]">
                    <AlertTriangle className="w-3.5 h-3.5 text-[var(--status-warning)] shrink-0 mt-0.5" />
                    <span className="text-[var(--text-primary)]">{active.weatherAlert}</span>
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-[var(--text-muted)]">Delivery Progress</span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      {active.progress}% · {active.distanceRemainingKm.toLocaleString()} km left
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                    <div className="h-full bg-[var(--accent-primary)]" style={{ width: `${active.progress}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div className="flex items-start gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[var(--text-muted)] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[var(--text-muted)]">Cargo & Carrier</p>
                      <p className="text-[var(--text-primary)] font-medium">{active.cargoType}</p>
                      <p className="text-[var(--text-secondary)]">{active.carrier}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--text-muted)] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[var(--text-muted)]">ETA (UTC)</p>
                      <p className="font-mono tabular-nums text-[var(--text-primary)]">
                        {active.eta.slice(0, 16).replace('T', ' ')}
                      </p>
                      <p className="text-[var(--text-secondary)]">{active.condition}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                  <MapPin className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" />
                  <span className="truncate">{active.currentLocation}</span>
                </div>

                {/* Compact Milestone List */}
                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5 max-h-[120px] overflow-y-auto">
                  {active.timeline.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11px] gap-2">
                      <span className={t.completed ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
                        {t.status}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                        {t.timestamp.slice(5, 16)}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => openXRayModal(active.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  Inspect Supply Chain X-Ray
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
