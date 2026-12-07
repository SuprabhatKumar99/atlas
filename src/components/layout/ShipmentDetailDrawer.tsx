import { useEffect } from 'react';
import { X, GitBranch, FileText, MapPin, Thermometer, Leaf, Truck } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { formatCurrency, StatusLabel } from '../ui/Primitives';

export function ShipmentDetailDrawer() {
  const activeShipmentId = useAtlasStore((s) => s.activeShipmentId);
  const activeXRayShipmentId = useAtlasStore((s) => s.activeXRayShipmentId);
  const openShipmentDrawer = useAtlasStore((s) => s.openShipmentDrawer);
  const openXRayModal = useAtlasStore((s) => s.openXRayModal);
  const shipments = useAtlasStore((s) => s.shipments);
  const updateShipment = useAtlasStore((s) => s.updateShipment);

  useEffect(() => {
    if (!activeShipmentId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeXRayShipmentId) {
        e.preventDefault();
        openShipmentDrawer(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeShipmentId, activeXRayShipmentId, openShipmentDrawer]);

  const shipment = shipments.find((s) => s.id === activeShipmentId);
  if (!shipment) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label={`Shipment ${shipment.id} operational details`}
      onClick={() => openShipmentDrawer(null)}
    >
      <div
        className="w-full max-w-lg h-full bg-[var(--bg-elevated)] border-l border-[var(--border-subtle)] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
              <span>{shipment.id}</span>
              <span aria-hidden="true">·</span>
              <span>{shipment.mode}</span>
              <span aria-hidden="true">·</span>
              <StatusLabel status={shipment.status} />
            </div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-1">
              {shipment.origin.name} → {shipment.destination.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openShipmentDrawer(null)}
            aria-label="Close shipment drawer"
            className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openXRayModal(shipment.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5" />
              Launch Supply Chain X-Ray
            </button>
            {shipment.status !== 'Delivered' && (
              <button
                type="button"
                onClick={() =>
                  updateShipment(shipment.id, {
                    status: 'Delivered',
                    progress: 100,
                    distanceRemainingKm: 0,
                  })
                }
                className="px-3.5 py-2 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              >
                Mark Delivered
              </button>
            )}
          </div>

          {shipment.weatherAlert && (
            <div className="p-3.5 rounded border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 text-xs text-[var(--text-primary)]">
              <p className="font-semibold text-[var(--status-warning)]">Operational Advisory</p>
              <p className="mt-0.5 text-[var(--text-secondary)]">{shipment.weatherAlert}</p>
            </div>
          )}

          {/* Progress */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[var(--text-secondary)]">Corridor Completion</span>
              <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                {shipment.progress}% ({shipment.distanceRemainingKm.toLocaleString()} km left)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] transition-all"
                style={{ width: `${shipment.progress}%` }}
              />
            </div>
          </div>

          {/* Core Telemetry Grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-4 border-y border-[var(--border-subtle)] text-xs">
            <div>
              <p className="text-[var(--text-muted)]">Cargo Classification</p>
              <p className="font-medium text-[var(--text-primary)] mt-0.5">{shipment.cargoType}</p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Carrier & Asset</p>
              <p className="font-medium text-[var(--text-primary)] mt-0.5">
                {shipment.carrier} · <span className="font-mono">{shipment.vehicleId}</span>
              </p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Cargo Value / Weight</p>
              <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                {formatCurrency(shipment.valueUsd)} · {(shipment.weightKg / 1000).toFixed(1)}t
              </p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Estimated Arrival (UTC)</p>
              <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                {shipment.eta.slice(0, 16).replace('T', ' ')}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-secondary)] mt-0.5 shrink-0" />
              <div>
                <p className="text-[var(--text-muted)]">Live Position</p>
                <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                  {shipment.currentCoords.lat.toFixed(2)}°, {shipment.currentCoords.lng.toFixed(2)}°
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Leaf className="w-3.5 h-3.5 text-[var(--status-success)] mt-0.5 shrink-0" />
              <div>
                <p className="text-[var(--text-muted)]">Carbon Emissions</p>
                <p className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                  {shipment.co2Kg.toLocaleString()} kg CO2e
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Thermometer className="w-3.5 h-3.5 text-[var(--accent-primary)] mt-0.5 shrink-0" />
              <div>
                <p className="text-[var(--text-muted)]">Cargo Condition</p>
                <p className="text-[var(--text-primary)] mt-0.5">
                  {shipment.condition} ({shipment.temperatureC}°C)
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Truck className="w-3.5 h-3.5 text-[var(--text-muted)] mt-0.5 shrink-0" />
              <div>
                <p className="text-[var(--text-muted)]">Linked Order / Hub</p>
                <p className="font-mono text-[var(--text-primary)] mt-0.5">
                  {shipment.orderId} · {shipment.warehouseId}
                </p>
              </div>
            </div>
          </div>

          {/* Tracking Timeline */}
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-3">
              Milestone Tracking History
            </h3>
            <ol className="space-y-4">
              {shipment.timeline.map((ev, i) => (
                <li key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${
                        ev.completed ? 'bg-[var(--accent-primary)]' : 'border border-[var(--border-strong)] bg-transparent'
                      }`}
                    />
                    {i < shipment.timeline.length - 1 && (
                      <span className="w-px flex-1 bg-[var(--border-subtle)] my-1" />
                    )}
                  </div>
                  <div className="pb-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-[var(--text-primary)]">{ev.status}</span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">{ev.timestamp}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ev.location}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{ev.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Documents */}
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-2.5">
              Trade & Customs Documents
            </h3>
            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded">
              {shipment.documents.map((doc) => (
                <div key={doc.name} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 text-[var(--text-primary)]">
                    <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span className="font-mono">{doc.name}</span>
                    <span className="text-[var(--text-muted)]">({doc.type})</span>
                  </span>
                  <StatusLabel status={doc.status === 'Verified' ? 'Completed' : 'At Customs'} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
