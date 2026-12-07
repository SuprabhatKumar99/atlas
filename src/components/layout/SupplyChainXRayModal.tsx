import { useEffect } from 'react';
import { X, Factory, Ship, Warehouse, ShoppingBag, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { resolveSupplyChainXRay } from '../../utils/logisticsLogic';
import { formatCurrency, StatusLabel } from '../ui/Primitives';

export function SupplyChainXRayModal() {
  const activeXRayShipmentId = useAtlasStore((s) => s.activeXRayShipmentId);
  const openXRayModal = useAtlasStore((s) => s.openXRayModal);
  const shipments = useAtlasStore((s) => s.shipments);
  const suppliers = useAtlasStore((s) => s.suppliers);
  const vehicles = useAtlasStore((s) => s.vehicles);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const orders = useAtlasStore((s) => s.orders);
  const incidents = useAtlasStore((s) => s.incidents);

  useEffect(() => {
    if (!activeXRayShipmentId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        openXRayModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeXRayShipmentId, openXRayModal]);

  if (!activeXRayShipmentId) return null;

  const xray = resolveSupplyChainXRay(activeXRayShipmentId, {
    shipments,
    suppliers,
    vehicles,
    warehouses,
    orders,
    incidents,
  });

  if (!xray) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Supply Chain X-Ray for ${xray.shipment.id}`}
      onClick={() => openXRayModal(null)}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-mono text-[var(--accent-primary)]">SUPPLY CHAIN X-RAY · DEPENDENCY CHAIN</p>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-0.5">
              {xray.shipment.id} — {xray.shipment.cargoType}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openXRayModal(null)}
            aria-label="Close Supply Chain X-Ray"
            className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* End-to-End Dependency Flow */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
            {/* 1. Supplier */}
            <div className="p-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Factory className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                    Upstream Supplier
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 hidden md:block" />
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {xray.supplier?.name ?? 'Verified Manufacturer'}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {xray.supplier?.country} · {xray.supplier?.category}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Reliability</span>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {xray.supplier?.reliabilityScore ?? 92}/100
                </span>
              </div>
            </div>

            {/* 2. Transport Asset */}
            <div className="p-4 rounded border border-[var(--accent-primary)]/50 bg-[var(--bg-surface)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Ship className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Active Transport
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 hidden md:block" />
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {xray.vehicle?.callSign ?? xray.shipment.vehicleId} ({xray.shipment.mode})
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {xray.shipment.origin.code} → {xray.shipment.destination.code} · {xray.shipment.carrier}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <StatusLabel status={xray.shipment.status} />
                <span className="font-mono tabular-nums text-[var(--text-primary)]">{xray.shipment.progress}%</span>
              </div>
            </div>

            {/* 3. Destination Warehouse */}
            <div className="p-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Warehouse className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                    Destination Hub
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 hidden md:block" />
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {xray.warehouse?.name ?? xray.shipment.destination.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {xray.warehouse?.city}, {xray.warehouse?.country}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Occupancy</span>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {xray.warehouse?.utilizationPct ?? 78}%
                </span>
              </div>
            </div>

            {/* 4. Downstream Orders */}
            <div className="p-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-2">
                  <ShoppingBag className="w-3.5 h-3.5 text-[var(--status-success)]" />
                  Customer Fulfillment
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {xray.linkedOrders[0]?.customerName ?? 'Enterprise Receiver'}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {xray.linkedOrders.length} linked order{xray.linkedOrders.length === 1 ? '' : 's'} · {xray.linkedOrders[0]?.stage ?? 'Scheduled'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Value</span>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {formatCurrency(xray.shipment.valueUsd)}
                </span>
              </div>
            </div>
          </div>

          {/* Risk & Carbon Exposure Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] mb-2">
                <AlertTriangle className="w-4 h-4 text-[var(--status-warning)]" />
                Corridor Risk & Disruption Exposure
              </div>
              {xray.relatedIncidents.length > 0 ? (
                <ul className="space-y-2 text-xs">
                  {xray.relatedIncidents.map((inc) => (
                    <li key={inc.id} className="text-[var(--text-secondary)]">
                      <span className="font-mono text-[var(--status-critical)]">{inc.id}</span> — {inc.title} (+{inc.estimatedDelayHours}h)
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  No active severe disruption alerts currently intersecting this consignment corridor.
                </p>
              )}
            </div>

            <div className="p-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                Cost & Emissions Telemetry
              </p>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-[var(--text-muted)]">Freight Cost</p>
                  <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                    {formatCurrency(xray.shipment.costUsd)}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">CO2 Footprint</p>
                  <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                    {xray.shipment.co2Kg.toLocaleString()} kg
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">Distance</p>
                  <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                    {xray.shipment.distanceKm.toLocaleString()} km
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
