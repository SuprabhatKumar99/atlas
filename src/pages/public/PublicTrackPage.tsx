import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, AlertCircle, PackageCheck, MapPin, Clock, Truck } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { AtlasLeafletMap } from '../../components/maps/AtlasLeafletMap';
import { StatusLabel } from '../../components/ui/Primitives';
import type { Shipment } from '../../data/types';

const SAMPLE_IDS = [
  { id: 'ATL-2026-0001', note: 'In Transit' },
  { id: 'ATL-2026-0002', note: 'Delayed' },
  { id: 'ATL-2026-0003', note: 'At Customs' },
  { id: 'ATL-2026-0004', note: 'Out for Delivery' },
  { id: 'ATL-2026-0005', note: 'Exception' },
];

export function PublicTrackPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const shipments = useAtlasStore((s) => s.shipments);
  const initialId = searchParams.get('id') || 'ATL-2026-0001';

  const [inputValue, setInputValue] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<Shipment | null>(() =>
    shipments.find((s) => s.id.toLowerCase() === initialId.toLowerCase()) ?? null
  );

  const runLookup = (code: string) => {
    const cleaned = code.trim().toUpperCase();
    setErrorMsg(null);

    if (!cleaned) {
      setResult(null);
      setErrorMsg('Enter a demonstration tracking code (for example, ATL-2026-0001).');
      return;
    }

    if (!/^ATL-\d{4}-\d{4}$/.test(cleaned)) {
      setResult(null);
      setErrorMsg(`Invalid tracking format "${cleaned}". Expected ATLAS demo format ATL-2026-XXXX.`);
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      const found = shipments.find((s) => s.id.toUpperCase() === cleaned) ?? null;
      setResult(found);
      if (!found) {
        setErrorMsg(`Shipment ${cleaned} was not found in the demonstration dataset (valid range ATL-2026-0001 to ATL-2026-0250).`);
      }
      setLoading(false);
    }, 260);
  };

  useEffect(() => {
    const q = searchParams.get('id');
    if (q) {
      setInputValue(q);
      runLookup(q);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim().toUpperCase();
    setSearchParams(cleaned ? { id: cleaned } : {});
    runLookup(cleaned);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-mono text-[var(--accent-primary)]">PUBLIC SHIPMENT TRACKING · DEMO PORTAL</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          Track a global consignment in real time
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          No sign-in required. Enter any demonstration ATLAS tracking number to inspect corridor milestones, live coordinates, and ETA.
        </p>
      </div>

      {/* Search Form */}
      <div className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="ATL-2026-0001"
              aria-label="Shipment tracking number"
              className="w-full pl-10 pr-4 py-2.5 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-sm text-[var(--text-primary)]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            Track Shipment
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]">
          <span className="text-[var(--text-muted)]">Try sample IDs:</span>
          {SAMPLE_IDS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setInputValue(s.id);
                setSearchParams({ id: s.id });
                runLookup(s.id);
              }}
              className="font-mono text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              {s.id} <span className="font-sans text-[var(--text-muted)]">({s.note})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4 animate-pulse">
          <div className="h-5 w-48 bg-[var(--bg-secondary)] rounded" />
          <div className="h-64 w-full bg-[var(--bg-secondary)] rounded" />
        </div>
      )}

      {/* Error / Not Found State */}
      {!loading && errorMsg && (
        <div
          role="alert"
          className="p-6 rounded-md border border-[var(--status-critical)]/40 bg-[var(--status-critical)]/5 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-[var(--status-critical)] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Lookup could not be completed</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Valid Result */}
      {!loading && result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            <AtlasLeafletMap
              shipments={[result]}
              selectedShipmentId={result.id}
              heightClass="h-[400px]"
              center={[result.currentCoords.lat, result.currentCoords.lng]}
              zoom={3}
              ariaLabel={`Route map for shipment ${result.id}`}
            />

            {/* Milestone Timeline */}
            <div className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-4">
                Tracking Milestones
              </h2>
              <ol className="space-y-4">
                {result.timeline.map((step, i) => (
                  <li key={i} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <span
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 ${
                          step.completed ? 'bg-[var(--accent-primary)]' : 'border border-[var(--border-strong)]'
                        }`}
                      />
                      {i < result.timeline.length - 1 && (
                        <span className="w-px flex-1 bg-[var(--border-subtle)] my-1" />
                      )}
                    </div>
                    <div className="pb-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">{step.status}</span>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                        <span className="font-mono text-[var(--text-muted)]">{step.timestamp}</span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">{step.location}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)]">{result.id}</p>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-0.5">
                  {result.origin.code} → {result.destination.code}
                </h2>
              </div>
              <StatusLabel status={result.status} className="text-sm" />
            </div>

            {result.weatherAlert && (
              <div className="p-3.5 rounded border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 text-xs">
                <p className="font-semibold text-[var(--status-warning)]">Transit Advisory</p>
                <p className="text-[var(--text-secondary)] mt-0.5">{result.weatherAlert}</p>
              </div>
            )}

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[var(--text-secondary)]">Corridor Progress</span>
                <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">{result.progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                <div className="h-full bg-[var(--accent-primary)]" style={{ width: `${result.progress}%` }} />
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-4 text-xs pt-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[var(--text-muted)]">Origin / Destination</dt>
                  <dd className="font-medium text-[var(--text-primary)] mt-0.5">
                    {result.origin.name} → {result.destination.name}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[var(--text-muted)]">Estimated Arrival (UTC)</dt>
                  <dd className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                    {result.eta.slice(0, 16).replace('T', ' ')} UTC · {result.distanceRemainingKm.toLocaleString()} km remaining
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[var(--text-muted)]">Mode & Carrier</dt>
                  <dd className="text-[var(--text-primary)] mt-0.5">
                    {result.mode} · {result.carrier}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <PackageCheck className="w-4 h-4 text-[var(--status-success)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[var(--text-muted)]">Cargo & Condition</dt>
                  <dd className="text-[var(--text-primary)] mt-0.5">
                    {result.cargoType} · {result.condition} ({result.temperatureC}°C)
                  </dd>
                </div>
              </div>
            </dl>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">Want full supply chain telemetry?</span>
              <Link to="/app/tracking" className="font-semibold text-[var(--accent-primary)] hover:underline">
                Open Live Workspace →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
