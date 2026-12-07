import { useMemo, useState } from 'react';
import { Plus, X, Leaf, Clock, DollarSign, Fuel } from 'lucide-react';
import { GLOBAL_HUBS } from '../../data/seed';
import { computeRouteOptions } from '../../utils/logisticsLogic';
import { AtlasLeafletMap, type RouteOverlay } from '../../components/maps/AtlasLeafletMap';
import { formatCurrency, PageHeader } from '../../components/ui/Primitives';

const STRATEGY_COLORS = ['#35E5C3', '#4D91FF', '#22C55E'];

export function RouteOptimizationPage() {
  const [originCode, setOriginCode] = useState('RTM');
  const [destCode, setDestCode] = useState('SIN');
  const [stopCodes, setStopCodes] = useState<string[]>(['DXB']);
  const [cargoTons, setCargoTons] = useState(14);
  const [vehicleClass, setVehicleClass] = useState<
    'Heavy Electric Truck' | 'Intermodal Rail' | 'Wide-Body Freighter' | 'Container Vessel'
  >('Intermodal Rail');
  const [selectedStrategyId, setSelectedStrategyId] = useState('opt-balanced');

  const origin = GLOBAL_HUBS.find((h) => h.code === originCode) ?? GLOBAL_HUBS[0];
  const destination = GLOBAL_HUBS.find((h) => h.code === destCode) ?? GLOBAL_HUBS[1];
  const stops = stopCodes
    .map((c) => GLOBAL_HUBS.find((h) => h.code === c))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const options = useMemo(
    () =>
      computeRouteOptions({
        origin,
        destination,
        stops,
        cargoTons,
        vehicleClass,
      }),
    [origin, destination, stops, cargoTons, vehicleClass]
  );

  const overlays: RouteOverlay[] = useMemo(
    () =>
      options.map((opt, idx) => ({
        id: opt.id,
        label: `${opt.strategy} (${opt.mode}): ${opt.distanceKm.toLocaleString()} km · ${opt.estimatedHours}h · ${opt.co2Kg.toLocaleString()} kg CO2`,
        waypoints: opt.waypoints,
        color: STRATEGY_COLORS[idx],
        dashed: opt.id !== selectedStrategyId,
        weight: opt.id === selectedStrategyId ? 3.5 : 1.8,
      })),
    [options, selectedStrategyId]
  );

  const addStop = () => {
    const candidate = GLOBAL_HUBS.find(
      (h) => h.code !== originCode && h.code !== destCode && !stopCodes.includes(h.code)
    );
    if (candidate && stopCodes.length < 2) {
      setStopCodes([...stopCodes, candidate.code]);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="NETWORK & PLANNING · DETERMINISTIC CORRIDOR MODEL"
        title="Route Optimization"
        description="Compare transit speed, freight cost, fuel usage, and CO2 emissions across simulated multi-modal corridors."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Planning Form */}
        <div className="xl:col-span-4 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4 text-xs">
          <p className="font-mono text-[11px] text-[var(--accent-primary)]">CORRIDOR PARAMETERS</p>

          <div>
            <label htmlFor="route-origin" className="block text-[var(--text-secondary)] mb-1">Origin Hub</label>
            <select
              id="route-origin"
              value={originCode}
              onChange={(e) => setOriginCode(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
            >
              {GLOBAL_HUBS.map((h) => (
                <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
              ))}
            </select>
          </div>

          {/* Intermediate Stops */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">Intermediate Waypoints ({stopCodes.length}/2)</span>
              {stopCodes.length < 2 && (
                <button
                  type="button"
                  onClick={addStop}
                  className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Stop
                </button>
              )}
            </div>
            {stopCodes.map((code, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  aria-label={`Intermediate stop ${idx + 1}`}
                  value={code}
                  onChange={(e) => {
                    const next = [...stopCodes];
                    next[idx] = e.target.value;
                    setStopCodes(next);
                  }}
                  className="flex-1 px-3 py-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                >
                  {GLOBAL_HUBS.map((h) => (
                    <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setStopCodes(stopCodes.filter((_, i) => i !== idx))}
                  aria-label="Remove intermediate stop"
                  className="p-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--status-critical)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="route-dest" className="block text-[var(--text-secondary)] mb-1">Destination Hub</label>
            <select
              id="route-dest"
              value={destCode}
              onChange={(e) => setDestCode(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
            >
              {GLOBAL_HUBS.map((h) => (
                <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="route-tons" className="block text-[var(--text-secondary)] mb-1">Payload (Tons)</label>
              <input
                id="route-tons"
                type="number"
                min={1}
                max={200}
                value={cargoTons}
                onChange={(e) => setCargoTons(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="route-vehicle" className="block text-[var(--text-secondary)] mb-1">Primary Asset</label>
              <select
                id="route-vehicle"
                value={vehicleClass}
                onChange={(e) => setVehicleClass(e.target.value as typeof vehicleClass)}
                className="w-full px-2.5 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              >
                <option value="Heavy Electric Truck">Heavy Electric Truck</option>
                <option value="Intermodal Rail">Intermodal Rail</option>
                <option value="Wide-Body Freighter">Wide-Body Freighter</option>
                <option value="Container Vessel">Container Vessel</option>
              </select>
            </div>
          </div>

          <p className="p-3 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] leading-relaxed">
            Planning notice: Alternative routes, costs, and emission metrics are deterministic frontend simulations and are not real-time turn-by-turn navigation instructions.
          </p>
        </div>

        {/* Right Map + Strategy Comparison Cards */}
        <div className="xl:col-span-8 space-y-4">
          <AtlasLeafletMap
            routeOverlays={overlays}
            heightClass="h-[380px]"
            ariaLabel="Alternative transportation routes comparison map"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {options.map((opt, idx) => {
              const isSelected = opt.id === selectedStrategyId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedStrategyId(opt.id)}
                  className={`text-left p-5 rounded-md border transition-colors cursor-pointer space-y-3 ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span style={{ color: STRATEGY_COLORS[idx] }}>{opt.strategy}</span>
                    <span className="text-[var(--text-muted)]">{opt.mode}</span>
                  </div>
                  <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {opt.distanceKm.toLocaleString()} km
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[var(--border-subtle)] text-xs">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span className="font-mono tabular-nums">{opt.estimatedHours}h</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span className="font-mono tabular-nums">{formatCurrency(opt.costUsd)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Fuel className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span className="font-mono tabular-nums">{opt.fuelLiters.toLocaleString()} L</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-[var(--status-success)]" />
                      <span className="font-mono tabular-nums">{opt.co2Kg.toLocaleString()} kg</span>
                    </div>
                  </div>
                  <p className="text-[11px] font-mono text-[var(--text-muted)]">
                    Reliability {opt.reliabilityPct}%
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
