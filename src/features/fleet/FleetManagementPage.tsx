import { useMemo, useState } from 'react';
import { LayoutGrid, Table as TableIcon, Fuel, Activity, Wrench, Gauge } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { useAtlasStore } from '../../store/useAtlasStore';
import type { TransportMode, Vehicle } from '../../data/types';
import { PageHeader, StatusLabel, formatCurrency } from '../../components/ui/Primitives';

export function FleetManagementPage() {
  const vehicles = useAtlasStore((s) => s.vehicles);
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const [modeFilter, setModeFilter] = useState<TransportMode | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<Vehicle['status'] | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(vehicles[0]?.id ?? 'VEH-001');

  const filtered = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          (modeFilter === 'All' || v.mode === modeFilter) &&
          (statusFilter === 'All' || v.status === statusFilter)
      ),
    [vehicles, modeFilter, statusFilter]
  );

  const selected = useMemo(
    () => filtered.find((v) => v.id === selectedId) ?? filtered[0] ?? vehicles[0],
    [filtered, selectedId, vehicles]
  );

  const activeCount = vehicles.filter((v) => v.status === 'Active').length;
  const idleCount = vehicles.filter((v) => v.status === 'Idle').length;
  const maintCount = vehicles.filter((v) => v.status === 'Maintenance' || v.status === 'Alert').length;
  const avgHealth = Math.round(vehicles.reduce((s, v) => s + v.healthScore, 0) / vehicles.length);

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="EXECUTION · FLEET TELEMETRY"
        title="Fleet Management"
        description="Monitor 80 multi-modal fleet assets across ocean vessels, cargo aircraft, intermodal locomotives, and electric road tractors."
        actions={
          <div className="inline-flex p-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <button
              type="button"
              onClick={() => setView('cards')}
              aria-label="Card view"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer ${
                view === 'cards' ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              aria-label="Table view"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer ${
                view === 'table' ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              Table
            </button>
          </div>
        }
      />

      {/* Fleet Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Active Vehicles</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-success)] mt-1">{activeCount}</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Idle / Standby</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">{idleCount}</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Maintenance / Alert</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-warning)] mt-1">{maintCount}</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Avg Fleet Health</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)] mt-1">{avgHealth}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Road', 'Ocean', 'Air', 'Rail'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setModeFilter(m)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
              modeFilter === m
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {m}
          </button>
        ))}
        <select
          aria-label="Filter vehicles by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as Vehicle['status'] | 'All')}
          className="ml-auto px-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          {(['All', 'Active', 'Idle', 'Maintenance', 'Alert'] as const).map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
          ))}
        </select>
      </div>

      {/* Main Layout: Fleet List + Selected Vehicle Telemetry Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7">
          {view === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[680px] overflow-y-auto pr-1">
              {filtered.slice(0, 28).map((v) => {
                const isSelected = selected?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[var(--accent-primary)]">{v.callSign}</span>
                      <StatusLabel status={v.status} />
                    </div>
                    <p className="font-display text-sm font-semibold text-[var(--text-primary)] mt-1">{v.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{v.type}</p>
                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[var(--border-subtle)] text-[11px]">
                      <div>
                        <span className="text-[var(--text-muted)]">Fuel</span>
                        <p className="font-mono tabular-nums text-[var(--text-primary)]">{v.fuelLevelPct}%</p>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)]">Health</span>
                        <p className="font-mono tabular-nums text-[var(--text-primary)]">{v.healthScore}%</p>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)]">Util</span>
                        <p className="font-mono tabular-nums text-[var(--text-primary)]">{v.utilizationPct}%</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto max-h-[680px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono">
                    <th className="py-2.5 px-3 font-medium">Call Sign</th>
                    <th className="py-2.5 px-3 font-medium">Mode</th>
                    <th className="py-2.5 px-3 font-medium">Operator</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium text-right">Fuel</th>
                    <th className="py-2.5 px-3 font-medium text-right">Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filtered.slice(0, 40).map((v) => (
                    <tr
                      key={v.id}
                      onClick={() => setSelectedId(v.id)}
                      className={`cursor-pointer ${selected?.id === v.id ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-secondary)]/50'}`}
                    >
                      <td className="py-2.5 px-3 font-mono font-semibold text-[var(--accent-primary)]">{v.callSign}</td>
                      <td className="py-2.5 px-3">{v.mode}</td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">{v.driverOrCaptain}</td>
                      <td className="py-2.5 px-3"><StatusLabel status={v.status} /></td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-right">{v.fuelLevelPct}%</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-right">{v.healthScore}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Vehicle Telemetry Inspector */}
        {selected && (
          <div className="xl:col-span-5 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <p className="font-mono text-xs text-[var(--accent-primary)]">
                  {selected.callSign} · {selected.mode.toUpperCase()} ASSET
                </p>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-0.5">
                  {selected.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">{selected.type}</p>
              </div>
              <StatusLabel status={selected.status} />
            </div>

            {/* Technical Schematic SVG Illustration */}
            <div className="p-4 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex items-center justify-between gap-4">
              <svg width="120" height="48" viewBox="0 0 120 48" fill="none" aria-hidden="true">
                <rect x="8" y="14" width="76" height="22" rx="2" stroke="var(--accent-primary)" strokeWidth="1.5" />
                <path d="M84 18H102L112 26V36H84V18Z" stroke="var(--accent-secondary)" strokeWidth="1.5" />
                <circle cx="28" cy="38" r="5" stroke="var(--text-primary)" strokeWidth="1.5" />
                <circle cx="96" cy="38" r="5" stroke="var(--text-primary)" strokeWidth="1.5" />
                <line x1="16" y1="22" x2="74" y2="22" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
              </svg>
              <div className="text-right text-xs font-mono">
                <p className="text-[var(--text-muted)]">SECTOR POSITION</p>
                <p className="text-[var(--text-primary)]">{selected.currentLocation}</p>
                <p className="text-[var(--text-muted)] tabular-nums">
                  {selected.currentCoords.lat.toFixed(2)}°, {selected.currentCoords.lng.toFixed(2)}°
                </p>
              </div>
            </div>

            {/* Sensor Metrics */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] flex items-center gap-2.5">
                <Fuel className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                <div>
                  <p className="text-[var(--text-muted)]">Fuel / Battery</p>
                  <p className="font-mono tabular-nums font-semibold">{selected.fuelLevelPct}%</p>
                </div>
              </div>
              <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] flex items-center gap-2.5">
                <Gauge className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                <div>
                  <p className="text-[var(--text-muted)]">Speed / Load</p>
                  <p className="font-mono tabular-nums font-semibold">
                    {selected.speedKmh} km/h · {selected.currentLoadTons.toLocaleString()}t
                  </p>
                </div>
              </div>
              <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-[var(--status-success)] shrink-0" />
                <div>
                  <p className="text-[var(--text-muted)]">Engine Temp / Health</p>
                  <p className="font-mono tabular-nums font-semibold">
                    {selected.engineTempC}°C · {selected.healthScore}%
                  </p>
                </div>
              </div>
              <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] flex items-center gap-2.5">
                <Wrench className="w-4 h-4 text-[var(--status-warning)] shrink-0" />
                <div>
                  <p className="text-[var(--text-muted)]">Next Service</p>
                  <p className="font-mono tabular-nums font-semibold">{selected.nextMaintenanceDate}</p>
                </div>
              </div>
            </div>

            {/* Telemetry Trend Chart */}
            <div>
              <p className="text-xs font-medium text-[var(--text-primary)] mb-2">24h Simulated Speed & Fuel Telemetry</p>
              <div className="h-[150px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selected.telemetryHistory}>
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={28} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        fontSize: 11,
                        borderRadius: 6,
                      }}
                    />
                    <Line type="monotone" dataKey="fuel" stroke="#35E5C3" strokeWidth={2} dot={false} name="Fuel %" />
                    <Line type="monotone" dataKey="speed" stroke="#4D91FF" strokeWidth={2} dot={false} name="Speed Index" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Maintenance Log */}
            <div>
              <p className="text-xs font-medium text-[var(--text-primary)] mb-2">Maintenance Schedule & History</p>
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded text-xs">
                {selected.maintenanceRecords.map((m, idx) => (
                  <div key={idx} className="px-3 py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[var(--text-primary)]">{m.service}</p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">{m.date}</p>
                    </div>
                    <div className="text-right">
                      <StatusLabel status={m.status} />
                      <p className="font-mono tabular-nums text-[11px] text-[var(--text-secondary)]">
                        {formatCurrency(m.costUsd)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
