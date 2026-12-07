import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { ATLAS_IMAGES } from '../../data/assets';
import { AtlasImage } from '../../components/ui/Primitives';

const PLATFORM_MODULES = [
  {
    id: 'command',
    name: 'Operations Command Center',
    route: '/app',
    headline: 'Real-time global geospatial visibility and 24-hour Time Machine replay',
    description: 'Monitor active international routes, inspect delayed consignments, scrub back 24 hours across shipping corridors, and switch into wallboard Mission Control Mode.',
    benefits: ['Unified Ocean, Air, Road, and Rail map canvas', 'Instant shipment detail drawer and Supply Chain X-Ray', 'Live Global Pulse event stream'],
    metric: '12,846 modeled consignments',
  },
  {
    id: 'warehouses',
    name: 'Warehouse Digital Twin',
    route: '/app/warehouses',
    headline: 'Spatial SVG floor plans with live pallet occupancy heatmaps',
    description: 'Inspect 12 international fulfillment hubs down to individual storage zones, cold-chain vaults, bonded customs areas, and dock bay activity.',
    benefits: ['Clickable SVG zone occupancy and temperature inspection', 'Cross-hub utilization comparison', 'Inbound and outbound dock timeline'],
    metric: '12 flagship hubs modeled',
  },
  {
    id: 'optimization',
    name: 'Route & Carbon Intelligence',
    route: '/app/routes',
    headline: 'Deterministic multi-modal corridor comparison before dispatch',
    description: 'Compare fastest transit, balanced intermodal, and lowest-emission strategies with calculated distance, fuel consumption, cost, and CO2 intensity.',
    benefits: ['Multi-stop corridor calculator', 'Road vs. Rail vs. Ocean carbon accounting', 'Interactive Leaflet alternative path overlay'],
    metric: 'Up to 68% modeled CO2 reduction',
  },
  {
    id: 'intelligence',
    name: 'ATLAS Intelligence Copilot',
    route: '/app/intelligence',
    headline: 'Dataset-grounded operational summaries and disruption answers',
    description: 'Query the local operational dataset in natural language to surface at-risk shipments, near-capacity hubs, supplier slippage, and reorder priorities.',
    benefits: ['Instant cross-module dataset analysis', 'Direct links to affected shipments and warehouses', 'Zero external API dependency'],
    metric: 'Sub-50ms local query resolution',
  },
];

export function PlatformPage() {
  const [selectedId, setSelectedId] = useState(PLATFORM_MODULES[0].id);
  const current = PLATFORM_MODULES.find((m) => m.id === selectedId) ?? PLATFORM_MODULES[0];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-mono text-[var(--accent-primary)]">THE ATLAS ECOSYSTEM</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)] leading-tight text-balance">
            One operating system for global supply chain execution
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            ATLAS unifies geospatial tracking, warehouse digital twins, inventory allocation, order fulfillment, supplier procurement, and risk mitigation in one cohesive architecture.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90"
            >
              Open Live Workspace
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              to="/request-demo"
              className="px-5 py-2.5 text-sm font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            >
              Schedule Architecture Review
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <AtlasImage
            src={ATLAS_IMAGES.aboutControlCenter}
            alt="ATLAS control center overlooking international port"
            className="w-full h-[340px] object-cover rounded-md border border-[var(--border-subtle)]"
          />
        </div>
      </div>

      {/* Interactive Module Preview Switcher */}
      <div className="space-y-6">
        <div>
          <p className="text-xs font-mono text-[var(--text-muted)]">INTERACTIVE MODULE EXPLORER</p>
          <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Inspect core ATLAS platform modules
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {PLATFORM_MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`px-4 py-2 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                selectedId === m.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs text-[var(--accent-primary)]">{current.metric}</p>
            <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {current.headline}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{current.description}</p>
            <ul className="space-y-2 pt-2">
              {current.benefits.map((b) => (
                <li key={b} className="flex items-center gap-2 text-sm text-[var(--text-primary)]">
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  {b}
                </li>
              ))}
            </ul>
            <div className="pt-4">
              <Link
                to={current.route}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Open {current.name} in Demo →
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 p-5 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex flex-col justify-between space-y-4">
            <p className="text-xs font-mono text-[var(--text-muted)]">DATA ARCHITECTURE LAYER</p>
            <div className="space-y-2.5 text-xs">
              {[
                { layer: '01. Telemetry Ingestion', detail: 'AIS, ELD, IoT cold-chain, EDI 214/856' },
                { layer: '02. Entity Graph', detail: 'Shipments ↔ Vehicles ↔ Warehouses ↔ Orders' },
                { layer: '03. Spatial & Time Engine', detail: '24-hour corridor interpolation & digital twins' },
                { layer: '04. Operational Copilot', detail: 'Instant anomaly detection & CSV reporting' },
              ].map((item) => (
                <div key={item.layer} className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <p className="font-mono font-medium text-[var(--text-primary)]">{item.layer}</p>
                  <p className="text-[var(--text-secondary)] mt-0.5">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
