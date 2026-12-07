import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { AtlasLeafletMap } from '../../components/maps/AtlasLeafletMap';
import type { Region } from '../../data/types';

const REGIONS: (Region | 'All')[] = ['All', 'Europe', 'Asia-Pacific', 'North America', 'Middle East'];

export function PublicNetworkPage() {
  const warehouses = useAtlasStore((s) => s.warehouses);
  const shipments = useAtlasStore((s) => s.shipments);
  const routes = useAtlasStore((s) => s.routes);
  const [region, setRegion] = useState<Region | 'All'>('All');

  const filteredWarehouses = useMemo(
    () => warehouses.filter((w) => region === 'All' || w.region === region),
    [warehouses, region]
  );

  const filteredShipments = useMemo(
    () =>
      shipments.filter(
        (s) => region === 'All' || s.origin.region === region || s.destination.region === region
      ),
    [shipments, region]
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-[var(--accent-primary)]">GLOBAL NETWORK · ILLUSTRATIVE DEMONSTRATION DATA</p>
          <h1 className="font-display text-4xl font-bold text-[var(--text-primary)]">
            Interconnected hubs, ports, and trade corridors
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Explore 12 simulated flagship distribution hubs and 30 multi-modal international corridors spanning Europe, Asia-Pacific, North America, and the Middle East.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter network by region">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                region === r
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Global Network Map */}
      <AtlasLeafletMap
        shipments={filteredShipments}
        warehouses={filteredWarehouses}
        heightClass="h-[480px]"
        ariaLabel="Global ATLAS logistics network map"
      />

      {/* Regional Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Modeled Flagship Hubs</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {filteredWarehouses.length}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Illustrative regional coverage</p>
        </div>
        <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Active Corridors</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {routes.filter((rt) => region === 'All' || rt.origin.region === region || rt.destination.region === region).length}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Ocean, Air, Road & Rail</p>
        </div>
        <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Total Pallet Capacity</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {filteredWarehouses.reduce((s, w) => s + w.totalCapacityPallets, 0).toLocaleString()}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Simulated digital-twin storage</p>
        </div>
        <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Avg Hub Utilization</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)] mt-1">
            {(
              filteredWarehouses.reduce((s, w) => s + w.utilizationPct, 0) / Math.max(1, filteredWarehouses.length)
            ).toFixed(1)}%
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Live demonstration snapshot</p>
        </div>
      </div>

      {/* Hub Directory Table */}
      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Global Distribution & Port Hubs
          </h2>
          <Link
            to="/app/warehouses"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Inspect Digital Twins in App
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono">
                <th className="py-3 px-4 font-medium">Hub Code</th>
                <th className="py-3 px-4 font-medium">Facility</th>
                <th className="py-3 px-4 font-medium">Region</th>
                <th className="py-3 px-4 font-medium">Coordinates</th>
                <th className="py-3 px-4 font-medium text-right">Utilization</th>
                <th className="py-3 px-4 font-medium text-right">Throughput / Hr</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredWarehouses.map((w) => (
                <tr key={w.id} className="hover:bg-[var(--bg-secondary)]/50">
                  <td className="py-3 px-4 font-mono font-semibold text-[var(--accent-primary)]">{w.code}</td>
                  <td className="py-3 px-4 text-[var(--text-primary)] font-medium">{w.name}</td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">{w.region}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[var(--text-muted)]">
                    {w.coords.lat.toFixed(2)}°, {w.coords.lng.toFixed(2)}°
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-primary)]">
                    {w.utilizationPct}%
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-secondary)]">
                    {w.throughputPerHour.toLocaleString()} pallets
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
