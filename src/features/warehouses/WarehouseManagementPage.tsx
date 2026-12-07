import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Thermometer, Layers, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { PageHeader, StatusLabel } from '../../components/ui/Primitives';

export function WarehouseManagementPage() {
  const [searchParams] = useSearchParams();
  const warehouses = useAtlasStore((s) => s.warehouses);
  const inventory = useAtlasStore((s) => s.inventory);

  const initialHub = searchParams.get('hub') || warehouses[1]?.id || warehouses[0].id;
  const [selectedHubId, setSelectedHubId] = useState(initialHub);
  const [heatmapMode, setHeatmapMode] = useState<'occupancy' | 'thermal'>('occupancy');

  const warehouse = useMemo(
    () => warehouses.find((w) => w.id === selectedHubId) ?? warehouses[0],
    [warehouses, selectedHubId]
  );

  const [selectedZoneCode, setSelectedZoneCode] = useState<string>('Z-A01');

  const activeZone = useMemo(
    () => warehouse.zones.find((z) => z.code === selectedZoneCode) ?? warehouse.zones[0],
    [warehouse, selectedZoneCode]
  );

  const zoneInventory = useMemo(
    () =>
      inventory
        .filter((item) => item.warehouseId === warehouse.id && item.zoneCode === activeZone.code)
        .slice(0, 8),
    [inventory, warehouse.id, activeZone.code]
  );

  const getZoneFill = (occ: number, temp: number) => {
    if (heatmapMode === 'thermal') {
      return temp < 0 ? 'rgba(77, 145, 255, 0.28)' : 'rgba(53, 229, 195, 0.14)';
    }
    if (occ >= 90) return 'rgba(239, 83, 80, 0.28)';
    if (occ >= 80) return 'rgba(245, 185, 66, 0.24)';
    return 'rgba(53, 229, 195, 0.16)';
  };

  const getZoneStroke = (occ: number, isSelected: boolean) => {
    if (isSelected) return 'var(--accent-primary)';
    if (occ >= 90) return '#EF5350';
    if (occ >= 80) return '#F5B942';
    return 'var(--border-strong)';
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="SIGNATURE MODULE · WAREHOUSE DIGITAL TWIN"
        title="Warehouse Management"
        description="Inspect spatial floor plans, zone-level pallet saturation heatmaps, loading bays, and live hub throughput across 12 global facilities."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select warehouse facility"
              value={warehouse.id}
              onChange={(e) => setSelectedHubId(e.target.value)}
              className="px-3 py-2 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} — {w.name} ({w.utilizationPct}%)
                </option>
              ))}
            </select>
            <div className="inline-flex p-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <button
                type="button"
                onClick={() => setHeatmapMode('occupancy')}
                className={`px-3 py-1.5 text-xs rounded cursor-pointer ${
                  heatmapMode === 'occupancy' ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'
                }`}
              >
                Capacity Heatmap
              </button>
              <button
                type="button"
                onClick={() => setHeatmapMode('thermal')}
                className={`px-3 py-1.5 text-xs rounded cursor-pointer ${
                  heatmapMode === 'thermal' ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'
                }`}
              >
                Thermal Zones
              </button>
            </div>
          </div>
        }
      />

      {/* Facility Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Overall Utilization</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)] mt-1">
            {warehouse.utilizationPct}%
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)]">
            {warehouse.usedPallets.toLocaleString()} / {warehouse.totalCapacityPallets.toLocaleString()} plts
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Available Storage</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {(warehouse.totalCapacityPallets - warehouse.usedPallets).toLocaleString()}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Open pallet slots</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Active Loading Bays</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {warehouse.loadingBaysActive} / {warehouse.loadingBaysTotal}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">{warehouse.automationLevel}</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Inbound Today</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-secondary)] mt-1 inline-flex items-center gap-1.5">
            <ArrowDownToLine className="w-4 h-4" />
            {warehouse.inboundToday}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Scheduled manifests</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Outbound Today</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-success)] mt-1 inline-flex items-center gap-1.5">
            <ArrowUpFromLine className="w-4 h-4" />
            {warehouse.outboundToday}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">{warehouse.throughputPerHour} pallets/hr</p>
        </div>
      </div>

      {/* Main Split: Interactive SVG Digital Twin Floor Plan + Zone Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {warehouse.name} — Spatial Floor Plan
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Select any storage zone below to inspect rack occupancy, thermal readings, and stored SKUs.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#35E5C3]/40 border border-[#35E5C3]" /> Optimal</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#F5B942]/40 border border-[#F5B942]" /> 80–89%</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#EF5350]/40 border border-[#EF5350]" /> ≥90% Congested</span>
            </div>
          </div>

          {/* Interactive SVG Digital Twin */}
          <div className="w-full overflow-x-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3">
            <svg
              viewBox="0 0 880 375"
              className="w-full min-w-[640px] h-auto"
              role="img"
              aria-label={`Interactive floor plan for ${warehouse.name}`}
            >
              {/* Architectural grid lines */}
              <defs>
                <pattern id="twinGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--map-grid)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="880" height="375" fill="url(#twinGrid)" />

              {/* Loading Bay strip at bottom */}
              {Array.from({ length: 10 }, (_, idx) => {
                const bx = 42 + idx * 82;
                const occupied = idx < Math.round((warehouse.loadingBaysActive / warehouse.loadingBaysTotal) * 10);
                return (
                  <g key={idx}>
                    <rect
                      x={bx}
                      y="336"
                      width="56"
                      height="24"
                      rx="2"
                      fill={occupied ? 'rgba(77, 145, 255, 0.22)' : 'transparent'}
                      stroke={occupied ? '#4D91FF' : 'var(--border-subtle)'}
                      strokeWidth="1"
                    />
                    <text x={bx + 28} y="352" textAnchor="middle" className="font-mono text-[9px] fill-[var(--text-muted)]">
                      BAY {String(idx + 1).padStart(2, '0')}
                    </text>
                  </g>
                );
              })}

              {/* Interactive Storage & Operational Zones */}
              {warehouse.zones.map((zone) => {
                const isSelected = activeZone.code === zone.code;
                return (
                  <g
                    key={zone.id}
                    onClick={() => setSelectedZoneCode(zone.code)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect zone ${zone.name} (${zone.occupancyPct}% occupied)`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedZoneCode(zone.code);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.width}
                      height={zone.height}
                      rx="4"
                      fill={getZoneFill(zone.occupancyPct, zone.temperatureC)}
                      stroke={getZoneStroke(zone.occupancyPct, isSelected)}
                      strokeWidth={isSelected ? '2.2' : '1.2'}
                    />
                    {/* Simulated Rack Aisles */}
                    {Array.from({ length: 4 }, (_, rIdx) => (
                      <line
                        key={rIdx}
                        x1={zone.x + 14}
                        y1={zone.y + 52 + rIdx * 16}
                        x2={zone.x + zone.width - 14}
                        y2={zone.y + 52 + rIdx * 16}
                        stroke="var(--border-strong)"
                        strokeOpacity="0.45"
                        strokeWidth="2"
                        strokeDasharray="10 4"
                      />
                    ))}
                    <text x={zone.x + 12} y={zone.y + 22} className="font-mono text-[11px] font-semibold fill-[var(--text-primary)]">
                      {zone.code}
                    </text>
                    <text x={zone.x + zone.width - 12} y={zone.y + 22} textAnchor="end" className="font-mono text-[11px] font-semibold fill-[var(--accent-primary)]">
                      {heatmapMode === 'thermal' ? `${zone.temperatureC}°C` : `${zone.occupancyPct}%`}
                    </text>
                    <text x={zone.x + 12} y={zone.y + 38} className="text-[11px] fill-[var(--text-secondary)]">
                      {zone.name}
                    </text>
                    <text x={zone.x + 12} y={zone.y + zone.height - 10} className="font-mono text-[10px] fill-[var(--text-muted)]">
                      {zone.usedPallets.toLocaleString()} / {zone.capacityPallets.toLocaleString()} plts · {zone.activeTasks} tasks
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Warehouse Activity Timeline */}
          <div className="pt-2">
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-2.5">
              Facility Activity Timeline
            </h3>
            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded text-xs">
              {warehouse.activityTimeline.map((ev, i) => (
                <div key={i} className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">{ev.time}</span>
                    <span className="font-mono text-[11px] text-[var(--accent-primary)]">{ev.bay}</span>
                    <span className="text-[var(--text-primary)] truncate">{ev.event}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">{ev.shipmentId}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Zone Inspector */}
        <div className="xl:col-span-4 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
          <div className="flex items-start justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <p className="font-mono text-xs text-[var(--accent-primary)]">
                ZONE {activeZone.code} · {activeZone.type.toUpperCase()}
              </p>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-0.5">
                {activeZone.name}
              </h2>
            </div>
            <StatusLabel status={activeZone.status} />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[var(--text-secondary)]">Rack Occupancy</span>
              <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                {activeZone.occupancyPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className={`h-full ${
                  activeZone.occupancyPct >= 90
                    ? 'bg-[var(--status-critical)]'
                    : activeZone.occupancyPct >= 80
                    ? 'bg-[var(--status-warning)]'
                    : 'bg-[var(--accent-primary)]'
                }`}
                style={{ width: `${activeZone.occupancyPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <Layers className="w-3.5 h-3.5" /> Pallets Used
              </span>
              <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)] mt-1">
                {activeZone.usedPallets.toLocaleString()} / {activeZone.capacityPallets.toLocaleString()}
              </p>
            </div>
            <div className="p-3 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <Thermometer className="w-3.5 h-3.5" /> Zone Temp
              </span>
              <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)] mt-1">
                {activeZone.temperatureC}°C
              </p>
            </div>
          </div>

          {/* Allocated SKUs in Selected Zone */}
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-2">
              Allocated SKUs in {activeZone.code}
            </h3>
            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded text-xs">
              {zoneInventory.length === 0 ? (
                <p className="p-4 text-[var(--text-muted)]">No individual SKUs currently staged in this zone.</p>
              ) : (
                zoneInventory.map((sku) => (
                  <div key={sku.id} className="px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[var(--accent-primary)]">{sku.sku}</p>
                      <p className="text-[var(--text-primary)] truncate">{sku.name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono tabular-nums text-[var(--text-primary)]">{sku.quantity} units</p>
                      <StatusLabel status={sku.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
