import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ChevronDown,
  Ship,
  Plane,
  Truck,
  Train,
  ShieldAlert,
  Leaf,
  Layers,
  Check,
} from 'lucide-react';
import { HeroGeospatialGlobe } from '../../components/maps/HeroGeospatialGlobe';
import { AtlasImage } from '../../components/ui/Primitives';
import { ATLAS_IMAGES } from '../../data/assets';
import { INDUSTRIES_DATA, LANDING_FAQS } from '../../data/publicContent';

const JOURNEY_STAGES = [
  {
    step: '01',
    title: 'Origin Manifest & Export Clearance',
    hub: 'Shanghai Yangshan (SHA)',
    coords: '31.23° N, 121.47° E',
    mode: 'Ocean Pre-Gate',
    detail: 'Digital bill of lading, commercial invoice, and container seal hash verified 14 hours prior to vessel berth arrival.',
    metric: '100% digital packet verified',
  },
  {
    step: '02',
    title: 'Deep-Sea Corridor Transit',
    hub: 'Pacific–Suez Maritime Lane',
    coords: '12.48° N, 88.14° E',
    mode: 'ULCV Container Ship',
    detail: 'Continuous AIS corridor telemetry tracks vessel speed, storm avoidance rerouting, and reefer thermal stability (-18.1°C).',
    metric: '14,820 km monitored live',
  },
  {
    step: '03',
    title: 'Port Discharge & Digital Twin Intake',
    hub: 'Rotterdam Europort (RTM)',
    coords: '51.92° N, 4.48° E',
    mode: 'Automated Cross-Dock',
    detail: 'Inbound containers route directly to pre-allocated Bay 04 and High-Bay Zone Z-A01 before gantry unloading begins.',
    metric: '34 min dock turnaround',
  },
  {
    step: '04',
    title: 'Intermodal Rail & Final Delivery',
    hub: 'Frankfurt Distribution Hub',
    coords: '50.11° N, 8.68° E',
    mode: 'Electrified Rail + Road',
    detail: 'Consolidated pallets transition onto low-carbon rail with live customer tracking links and verified proof of delivery.',
    metric: '68% lower CO2 vs. road',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [trackingQuery, setTrackingQuery] = useState('');
  const [activeStage, setActiveStage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = trackingQuery.trim() || 'ATL-2026-0001';
    navigate(`/track?id=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative border-b border-[var(--border-subtle)] overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-mono text-[var(--accent-primary)] tracking-wider">
                  GLOBAL LOGISTICS & SUPPLY CHAIN INTELLIGENCE · DEMO PLATFORM
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.05] text-[var(--text-primary)] text-balance">
                  The world moves.
                  <br />
                  ATLAS keeps you ahead.
                </h1>
                <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
                  One intelligent platform connecting every shipment, warehouse, vehicle, and supply chain decision.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/app"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Explore Platform
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/network"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors whitespace-nowrap"
                  >
                    View Global Network
                  </Link>
                </div>
              </div>

              {/* Instant Public Shipment Tracking Bar */}
              <div className="pt-6 border-t border-[var(--border-subtle)]">
                <form onSubmit={handleTrackSubmit} className="space-y-2.5">
                  <label htmlFor="hero-track-input" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Track a demonstration shipment without signing in
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="hero-track-input"
                        type="text"
                        value={trackingQuery}
                        onChange={(e) => setTrackingQuery(e.target.value)}
                        placeholder="Enter tracking ID (e.g. ATL-2026-0001)"
                        className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-xs font-semibold rounded bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Track Shipment
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                    <span>Sample IDs:</span>
                    {['ATL-2026-0001', 'ATL-2026-0002', 'ATL-2026-0003'].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => navigate(`/track?id=${sample}`)}
                        className="font-mono text-[var(--accent-primary)] hover:underline cursor-pointer"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </form>
              </div>
            </div>

            {/* Right Interactive Globe Visualization */}
            <div className="lg:col-span-6">
              <HeroGeospatialGlobe />
            </div>
          </div>

          {/* 4-Column Full-Width Operational Statistics Strip (Demonstration Data) */}
          <div className="mt-14 pt-8 border-t border-[var(--border-subtle)] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                12,846
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Active Shipments Monitored · Demo Baseline
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[var(--accent-primary)]">
                96.4%
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                On-Time Corridor Delivery · 90-Day Simulated
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                1,248
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Multi-Modal Fleet Assets · Ocean, Air, Road, Rail
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                12 Hubs
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Interactive Warehouse Digital Twins · 78.6% Avg Util
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ASYMMETRICAL BENTO GRID — PLATFORM CAPABILITIES */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono text-[var(--text-muted)]">PLATFORM ARCHITECTURE</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] mt-2 text-balance">
              Engineered for absolute operational clarity
            </h2>
          </div>
          <Link
            to="/platform"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap"
          >
            Explore full platform architecture
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Large 2-col Feature Card with Photography */}
          <div className="md:col-span-2 relative rounded-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] min-h-[340px] flex flex-col justify-end">
            <AtlasImage
              src={ATLAS_IMAGES.heroPort}
              alt="Automated deep-water container terminal and intermodal rail corridor"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080D14] via-[#080D14]/65 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 max-w-xl">
              <p className="text-xs font-mono text-[#35E5C3]">01. Operations Command Center</p>
              <h3 className="font-display text-2xl font-semibold text-white mt-1.5">
                Live geospatial mission control with 24-hour Time Machine replay
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Correlate maritime lanes, air corridors, warehouse saturation, and active weather disruptions on one unified coordinate plane.
              </p>
              <Link
                to="/app"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#35E5C3] mt-4 hover:underline"
              >
                Launch Command Center →
              </Link>
            </div>
          </div>

          {/* 1-col Asymmetric Card */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-[var(--text-muted)]">02. Supply Chain X-Ray</p>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-2">
                Trace every dependency from Tier-1 supplier to customer dock
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                Select any consignment to inspect upstream supplier reliability, assigned vehicle telemetry, destination rack allocation, and impacted customer orders instantly.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] space-y-2 text-xs font-mono text-[var(--text-secondary)]">
              <div className="flex justify-between">
                <span>Supplier → Origin Hub</span>
                <span className="text-[var(--status-success)]">Verified</span>
              </div>
              <div className="flex justify-between">
                <span>Vessel / Air Asset</span>
                <span className="text-[var(--accent-primary)]">Telemetry Active</span>
              </div>
              <div className="flex justify-between">
                <span>Destination Warehouse</span>
                <span className="text-[var(--text-primary)]">Bay 04 Assigned</span>
              </div>
            </div>
          </div>

          {/* Row 2: Warehouse Digital Twin */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col">
            <div className="h-44 overflow-hidden">
              <AtlasImage
                src={ATLAS_IMAGES.warehouseAutomation}
                alt="High-bay automated logistics warehouse with autonomous mobile robots"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[var(--text-muted)]">03. Warehouse Digital Twin</p>
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-1.5">
                  Interactive spatial floor plans & capacity heatmaps
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                  Click into receiving docks, high-bay aisles, cold-chain vaults, and bonded zones across 12 global hubs.
                </p>
              </div>
              <Link to="/app/warehouses" className="text-xs font-semibold text-[var(--accent-primary)] mt-4 hover:underline">
                Inspect Digital Twin →
              </Link>
            </div>
          </div>

          {/* Row 2: Carbon & Route Intelligence */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between">
            <div>
              <Leaf className="w-5 h-5 text-[var(--status-success)] mb-3" />
              <p className="text-xs font-mono text-[var(--text-muted)]">04. Carbon & Route Optimization</p>
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-1.5">
                Compare transit time, cost, and CO2 intensity before dispatch
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                Evaluate express air, balanced intermodal, and low-emission rail/ocean paths side-by-side with deterministic planning calculators.
              </p>
            </div>
            <Link to="/app/routes" className="text-xs font-semibold text-[var(--accent-primary)] mt-4 hover:underline">
              Open Route Optimizer →
            </Link>
          </div>

          {/* Row 2: Risk & ATLAS Intelligence */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between">
            <div>
              <ShieldAlert className="w-5 h-5 text-[var(--status-warning)] mb-3" />
              <p className="text-xs font-mono text-[var(--text-muted)]">05. Risk & ATLAS Intelligence</p>
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-1.5">
                Proactive disruption triage and dataset-grounded summaries
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                Surface port congestion, weather advisories, and supplier slippage alongside clear mitigation playbooks.
              </p>
            </div>
            <Link to="/app/intelligence" className="text-xs font-semibold text-[var(--accent-primary)] mt-4 hover:underline">
              Ask ATLAS Intelligence →
            </Link>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE SHIPMENT JOURNEY DEMONSTRATION */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono text-[var(--text-muted)]">END-TO-END TRACEABILITY</p>
            <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)] mt-2 text-balance">
              Follow a multi-modal consignment from factory gate to final delivery
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2">
              {JOURNEY_STAGES.map((stage, idx) => {
                const isActive = activeStage === idx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    className={`w-full text-left p-4 rounded border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className={isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}>
                        Stage {stage.step} · {stage.mode}
                      </span>
                      <span className="text-[var(--text-muted)]">{stage.hub}</span>
                    </div>
                    <p className="font-display text-base font-semibold text-[var(--text-primary)] mt-1">
                      {stage.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
                <span className="font-mono text-xs text-[var(--accent-primary)]">
                  MILESTONE {JOURNEY_STAGES[activeStage].step} OF 04 · {JOURNEY_STAGES[activeStage].coords}
                </span>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {JOURNEY_STAGES[activeStage].metric}
                </span>
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  {JOURNEY_STAGES[activeStage].title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                  {JOURNEY_STAGES[activeStage].detail}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--border-subtle)] text-xs">
                <div>
                  <p className="text-[var(--text-muted)]">Active Facility</p>
                  <p className="font-medium text-[var(--text-primary)] mt-1">{JOURNEY_STAGES[activeStage].hub}</p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">Transport Mode</p>
                  <p className="font-medium text-[var(--text-primary)] mt-1">{JOURNEY_STAGES[activeStage].mode}</p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">Sample Tracking ID</p>
                  <Link to="/track?id=ATL-2026-0001" className="font-mono text-[var(--accent-primary)] hover:underline mt-1 inline-block">
                    ATL-2026-0001 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TRANSPORTATION MODES & INDUSTRY COVERAGE */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">
        {/* Transportation Modes */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-mono text-[var(--text-muted)]">MULTI-MODAL EXECUTION</p>
              <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)] mt-2">
                Unified visibility across all four freight modes
              </h2>
            </div>
            <Link to="/solutions" className="text-sm font-medium text-[var(--accent-primary)] hover:underline">
              Compare all 9 solutions →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: 'Ocean Freight', slug: 'ocean-freight', icon: Ship, stat: '118 maritime lanes', img: ATLAS_IMAGES.oceanFreight, desc: 'Deep-sea container tracking, port queue telemetry, and demurrage control.' },
              { title: 'Air Cargo', slug: 'air-freight', icon: Plane, stat: '98.6% priority SLA', img: ATLAS_IMAGES.airCargo, desc: 'Express wide-body freighter coordination and active cold-chain chain of custody.' },
              { title: 'Road Freight', slug: 'road-transportation', icon: Truck, stat: '18.4% fewer empty miles', desc: 'Regional fleet dispatch, electric drayage scheduling, and dock-bay synchronization.' },
              { title: 'Intermodal Rail', slug: 'rail-logistics', icon: Train, stat: '68.5% lower CO2', desc: 'High-capacity port-to-inland corridors optimizing cost and carbon intensity.' },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <Link
                  key={mode.slug}
                  to={`/solutions/${mode.slug}`}
                  className="group rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
                >
                  {mode.img ? (
                    <div className="h-36 overflow-hidden">
                      <AtlasImage src={mode.img} alt={mode.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                    </div>
                  ) : (
                    <div className="h-36 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] p-5 flex flex-col justify-between">
                      <Icon className="w-6 h-6 text-[var(--accent-primary)]" />
                      <span className="font-mono text-xs text-[var(--text-secondary)]">{mode.stat}</span>
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                        {mode.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">{mode.desc}</p>
                    </div>
                    <p className="text-xs font-mono text-[var(--text-muted)] mt-4">{mode.stat}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Industry Verticals + Illustrative Impact Proof */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 border-t border-[var(--border-subtle)]">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-mono text-[var(--text-muted)]">INDUSTRY VERTICALS & PROOF</p>
            <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)] text-balance">
              Tailored workflows for regulated and high-velocity supply chains
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              From -18°C pharmaceutical cold chains to automotive battery logistics, ATLAS adapts compliance, inventory aging, and SLA monitoring to your vertical.
            </p>
            <div className="pt-4 space-y-3 border-t border-[var(--border-subtle)]">
              <p className="text-xs font-mono text-[var(--text-muted)]">ILLUSTRATIVE OUTCOMES (DEMO BENCHMARKS)</p>
              <div className="space-y-2 text-sm text-[var(--text-primary)]">
                <p className="flex items-center gap-2"><Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0" /> 37% faster simulated customs packet clearance</p>
                <p className="flex items-center gap-2"><Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0" /> 22% reduction in modeled container berth dwell</p>
                <p className="flex items-center gap-2"><Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0" /> 14.2% working capital freed via hub stock balancing</p>
              </div>
            </div>
            <Link
              to="/industries"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline pt-2"
            >
              Explore all 8 industries →
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {INDUSTRIES_DATA.slice(0, 6).map((ind) => (
              <Link
                key={ind.slug}
                to={`/industries/${ind.slug}`}
                className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">{ind.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">{ind.summary}</p>
                </div>
                <p className="font-mono text-[11px] text-[var(--accent-primary)] mt-4">{ind.useCaseMetric}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Enterprise Integrations */}
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <Layers className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
              ENTERPRISE INTEGRATION MESH (CONCEPTUAL ARCHITECTURE)
            </div>
            <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] mt-2">
              Designed to connect with ERP, WMS, EDI, and carrier telemetry streams
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              Standardized webhook, EDI X12/EDIFACT, and REST schemas unify order books, customs brokers, and warehouse robotics into one normalized data model.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono text-[var(--text-primary)] shrink-0">
            {['SAP S/4HANA', 'Oracle SCM', 'EDI X12 / 214', 'AIS Vessel Feeds', 'IoT Thermal', 'WMS Robotics'].map((item) => (
              <div key={item} className="px-3.5 py-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ & FINAL CONVERSION CTA */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-mono text-[var(--text-muted)]">FREQUENTLY ASKED QUESTIONS</p>
            <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)] mt-2">
              Transparent answers about the ATLAS showcase
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
              Need deeper platform documentation or want to schedule a guided walkthrough? Visit the Help Center or Request a Demo.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <Link to="/help" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                Visit Help Center →
              </Link>
              <Link to="/request-demo" className="text-xs font-semibold text-[var(--text-primary)] hover:underline">
                Request a Demo →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-medium text-sm text-[var(--text-primary)]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Final Conversion CTA */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-[var(--accent-primary)]">INSTANT INTERACTIVE WORKSPACE</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] mt-1.5">
                Experience the Operations Command Center live
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-xl">
                No account creation required. Explore 250 interconnected shipments, 12 warehouse digital twins, route optimization, and ATLAS Intelligence directly in your browser.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 whitespace-nowrap"
              >
                Launch Platform Demo
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                to="/request-demo"
                className="px-5 py-3 text-sm font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] whitespace-nowrap"
              >
                Request Guided Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
