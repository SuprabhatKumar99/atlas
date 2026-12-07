import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAtlasStore } from '../../store/useAtlasStore';
import { AtlasLeafletMap } from '../../components/maps/AtlasLeafletMap';
import { StatusLabel } from '../../components/ui/Primitives';
import type { TransportMode } from '../../data/types';

const MODES: (TransportMode | 'All')[] = ['All', 'Ocean', 'Air', 'Road', 'Rail'];
const STATUS_COLORS = ['#35E5C3', '#4D91FF', '#22C55E', '#F5B942', '#EF5350'];

export function CommandCenterPage() {
  const shipments = useAtlasStore((s) => s.shipments);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const incidents = useAtlasStore((s) => s.incidents);
  const analytics = useAtlasStore((s) => s.analytics);
  const activities = useAtlasStore((s) => s.activities);
  const missionControlMode = useAtlasStore((s) => s.missionControlMode);
  const openShipmentDrawer = useAtlasStore((s) => s.openShipmentDrawer);

  // Map & Operational Time Machine state
  const [modeFilter, setModeFilter] = useState<TransportMode | 'All'>('All');
  const [hoursOffset, setHoursOffset] = useState<number>(0); // -24 to 0
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 2 | 4>(1);
  const [pulseExpanded, setPulseExpanded] = useState(true);

  // Operational Time Machine playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setHoursOffset((prev) => {
        const next = Number((prev + 0.5 * playSpeed).toFixed(1));
        if (next >= 0) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlaying, playSpeed]);

  // Delta adjustments on top of flagship KPI baselines so user CRUD actions dynamically reflect
  const shipmentDelta = shipments.length - 250;
  const openDisruptionsCount = incidents.filter((i) => !i.resolved).length;

  const kpis = useMemo(() => {
    const activeShipments = 12846 + shipmentDelta;
    const inTransitDelta = shipments.filter((s) => s.status === 'In Transit').length - 92;
    const inTransit = Math.max(8200, 8392 + inTransitDelta);
    return [
      {
        label: 'Active Shipments',
        value: activeShipments.toLocaleString(),
        trend: '+4.2%',
        positive: true,
        context: 'vs. prior 30d',
        spark: [62, 68, 65, 72, 79, 84, 88],
      },
      {
        label: 'In-Transit Shipments',
        value: inTransit.toLocaleString(),
        trend: '+2.8%',
        positive: true,
        context: '4 active modes',
        spark: [50, 54, 58, 56, 62, 65, 70],
      },
      {
        label: 'On-Time Delivery',
        value: '96.4%',
        trend: '+0.9%',
        positive: true,
        context: 'Target ≥ 95.0%',
        spark: [94.8, 95.1, 95.6, 95.9, 96.1, 96.2, 96.4],
      },
      {
        label: 'Active Fleet',
        value: '1,248',
        trend: '91.2%',
        positive: true,
        context: '80 tracked units',
        spark: [78, 82, 85, 84, 88, 90, 91],
      },
      {
        label: 'Warehouse Utilization',
        value: '78.6%',
        trend: '+1.4%',
        positive: true,
        context: '12 digital twins',
        spark: [72, 74, 75, 76, 77, 78, 78.6],
      },
      {
        label: 'Operational Disruptions',
        value: String(Math.min(14, openDisruptionsCount)),
        trend: openDisruptionsCount <= 14 ? '3 critical' : 'Monitor',
        positive: false,
        context: 'Simulated advisories',
        spark: [19, 17, 16, 18, 15, 14, Math.min(14, openDisruptionsCount)],
      },
    ];
  }, [shipmentDelta, shipments, openDisruptionsCount]);

  // Chart data derived directly from seeded store
  const last14Days = useMemo(
    () =>
      analytics.slice(-14).map((d) => ({
        date: d.date.slice(5),
        onTimePct: d.onTimePct,
        shipments: d.shipments,
        delayed: d.delayed,
      })),
    [analytics]
  );

  const statusDistribution = useMemo(() => {
    const counts = {
      'In Transit': 0,
      Delivered: 0,
      'At Customs': 0,
      'Delayed / Exception': 0,
      Scheduled: 0,
    };
    shipments.forEach((s) => {
      if (s.status === 'In Transit' || s.status === 'Out for Delivery') counts['In Transit']++;
      else if (s.status === 'Delivered') counts.Delivered++;
      else if (s.status === 'At Customs') counts['At Customs']++;
      else if (s.status === 'Delayed' || s.status === 'Exception') counts['Delayed / Exception']++;
      else counts.Scheduled++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [shipments]);

  const regionalData = useMemo(() => {
    const map = new Map<string, number>();
    shipments.forEach((s) => {
      map.set(s.destination.region, (map.get(s.destination.region) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([region, count]) => ({
      region: region.replace('North America', 'N. America').replace('Latin America', 'LatAm'),
      count,
    }));
  }, [shipments]);

  const priorityAlerts = useMemo(
    () => incidents.filter((i) => !i.resolved).slice(0, 4),
    [incidents]
  );

  const upcomingArrivals = useMemo(
    () =>
      shipments
        .filter((s) => s.status === 'In Transit' || s.status === 'Out for Delivery')
        .sort((a, b) => b.progress - a.progress)
        .slice(0, 5),
    [shipments]
  );

  const replayLabel =
    hoursOffset === 0
      ? 'LIVE TELEMETRY (0h)'
      : `REPLAY: ${Math.abs(hoursOffset).toFixed(1)}h AGO`;

  return (
    <div className="space-y-5">
      {/* 1. OPERATIONAL KPI STRIP */}
      <section aria-label="Operational Key Performance Indicators" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => {
          const min = Math.min(...kpi.spark);
          const max = Math.max(...kpi.spark) || 1;
          const range = max - min || 1;
          const pts = kpi.spark
            .map((v, i) => `${(i / (kpi.spark.length - 1)) * 64},${20 - ((v - min) / range) * 16}`)
            .join(' ');
          return (
            <div
              key={kpi.label}
              className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-medium text-[var(--text-secondary)] leading-snug">{kpi.label}</p>
                <svg width="64" height="22" viewBox="0 0 64 22" aria-hidden="true" className="shrink-0">
                  <polyline
                    fill="none"
                    stroke={kpi.positive ? 'var(--accent-primary)' : 'var(--status-warning)'}
                    strokeWidth="1.6"
                    points={pts}
                  />
                </svg>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                  {kpi.value}
                </span>
                <span
                  className={`text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 ${
                    kpi.positive ? 'text-[var(--status-success)]' : 'text-[var(--status-warning)]'
                  }`}
                >
                  {kpi.trend}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">{kpi.context}</p>
            </div>
          );
        })}
      </section>

      {/* 2. PRIMARY 12-COLUMN MISSION CONTROL GRID: MAP + GLOBAL PULSE */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Global Operations Map (8 or 9 cols) */}
        <div className="xl:col-span-8 flex flex-col rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {/* Map Toolbar */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Global Operations Map
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Click any shipment marker to inspect telemetry & Supply Chain X-Ray
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter map by transport mode">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter(m)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    modeFilter === m
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Map Canvas */}
          <div className="flex-1 flex flex-col p-3">
            <AtlasLeafletMap
              shipments={shipments}
              warehouses={warehouses}
              incidents={incidents}
              modeFilter={modeFilter}
              hoursOffset={hoursOffset}
              onSelectShipment={(id) => openShipmentDrawer(id)}
              heightClass={missionControlMode ? 'h-[560px]' : 'h-[400px] xl:flex-1 xl:min-h-[490px]'}
              ariaLabel="Global Operations Center live shipping corridor map"
            />
          </div>

          {/* SIGNATURE FEATURE A: OPERATIONAL TIME MACHINE */}
          <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (hoursOffset === 0) setHoursOffset(-24);
                  setIsPlaying((p) => !p);
                }}
                aria-label={isPlaying ? 'Pause Operational Time Machine' : 'Play Operational Time Machine'}
                className="w-7 h-7 flex items-center justify-center rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setHoursOffset(0);
                }}
                aria-label="Reset Time Machine to live"
                className="w-7 h-7 flex items-center justify-center rounded border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPlaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
                aria-label="Adjust Time Machine playback speed"
                className="px-2 py-1 text-[11px] font-mono rounded border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
              >
                {playSpeed}x
              </button>
            </div>

            <div className="flex-1 flex items-center gap-3">
              <span className="font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">-24h</span>
              <input
                type="range"
                min={-24}
                max={0}
                step={0.5}
                value={hoursOffset}
                onChange={(e) => {
                  setIsPlaying(false);
                  setHoursOffset(Number(e.target.value));
                }}
                aria-label="Operational Time Machine 24-hour scrubber"
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
              <span className="font-mono text-[11px] text-[var(--accent-primary)] whitespace-nowrap tabular-nums">
                {replayLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Global Pulse (Signature B) & Priority Alerts */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          {/* Global Pulse Live Feed */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Global Pulse
                </h2>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">· Simulated Stream</span>
              </div>
              <button
                type="button"
                onClick={() => setPulseExpanded((v) => !v)}
                aria-label={pulseExpanded ? 'Collapse Global Pulse' : 'Expand Global Pulse'}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {pulseExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {pulseExpanded && (
              <ul className="divide-y divide-[var(--border-subtle)] max-h-[268px] overflow-y-auto">
                {activities.slice(0, 7).map((ev) => (
                  <li key={ev.id} className="px-4 py-2.5 hover:bg-[var(--bg-secondary)]/50 transition-colors">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span
                        className={
                          ev.severity === 'critical'
                            ? 'text-[var(--status-critical)]'
                            : ev.severity === 'warning'
                            ? 'text-[var(--status-warning)]'
                            : ev.severity === 'success'
                            ? 'text-[var(--status-success)]'
                            : 'text-[var(--accent-primary)]'
                        }
                      >
                        {ev.category}
                      </span>
                      <span className="text-[var(--text-muted)] tabular-nums">{ev.timestamp}</span>
                    </div>
                    <p className="text-xs font-medium text-[var(--text-primary)] mt-0.5">{ev.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-1">{ev.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Priority Disruption Alerts */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex-1 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Priority Disruption Alerts
              </h2>
              <Link to="/app/risks" className="text-xs text-[var(--accent-primary)] hover:underline">
                All Risks →
              </Link>
            </div>
            <ul className="divide-y divide-[var(--border-subtle)] flex-1">
              {priorityAlerts.map((inc) => (
                <li key={inc.id} className="px-4 py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <AlertTriangle
                        className={`w-3.5 h-3.5 shrink-0 ${
                          inc.severity === 'Critical' ? 'text-[var(--status-critical)]' : 'text-[var(--status-warning)]'
                        }`}
                      />
                      <span className="text-[var(--text-muted)]">{inc.id}</span>
                      <StatusLabel status={inc.severity} />
                    </div>
                    <p className="font-medium text-[var(--text-primary)] mt-1 truncate">{inc.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {inc.location} · +{inc.estimatedDelayHours}h est. delay
                    </p>
                  </div>
                  <Link
                    to="/app/risks"
                    aria-label={`Inspect incident ${inc.id}`}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] shrink-0"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. SECONDARY ANALYTICAL ROW (HIDDEN IN MISSION CONTROL MODE FOR WALLBOARD FOCUS) */}
      {!missionControlMode && (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Delivery Performance Trend (5 cols) */}
            <div className="lg:col-span-5 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Delivery Performance Trend (14d)
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)]">Daily on-time rate % across all corridors</p>
                </div>
                <span className="font-mono text-xs text-[var(--accent-primary)] tabular-nums">Avg 96.4%</span>
              </div>
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={last14Days}>
                    <defs>
                      <linearGradient id="otdFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#35E5C3" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#35E5C3" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[92, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={32} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        fontSize: 12,
                        borderRadius: 6,
                      }}
                    />
                    <Area type="monotone" dataKey="onTimePct" stroke="#35E5C3" strokeWidth={2} fill="url(#otdFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Shipment Status Distribution (3 cols) */}
            <div className="lg:col-span-3 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Status Distribution
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">250 tracked sample consignments</p>
              </div>
              <div className="h-[155px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={44}
                      outerRadius={66}
                      paddingAngle={2}
                    >
                      {statusDistribution.map((_, idx) => (
                        <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        fontSize: 11,
                        borderRadius: 6,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                {statusDistribution.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] truncate">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[idx] }} />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Regional Distribution (4 cols) */}
            <div className="lg:col-span-4 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Regional Volume Breakdown
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)]">Inbound shipments by destination theater</p>
                </div>
              </div>
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionalData} layout="vertical" margin={{ left: 8, right: 12 }}>
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="region" type="category" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={76} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        fontSize: 12,
                        borderRadius: 6,
                      }}
                    />
                    <Bar dataKey="count" fill="#4D91FF" radius={[0, 3, 3, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* 4. UPCOMING ARRIVALS + WAREHOUSE UTILIZATION */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Upcoming Arrivals Table (7 cols) */}
            <div className="lg:col-span-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Upcoming Corridor Arrivals
                </h2>
                <Link to="/app/shipments" className="text-xs text-[var(--accent-primary)] hover:underline">
                  Manage All Shipments →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono">
                      <th className="py-2.5 px-4 font-medium">Shipment</th>
                      <th className="py-2.5 px-4 font-medium">Corridor</th>
                      <th className="py-2.5 px-4 font-medium">Mode</th>
                      <th className="py-2.5 px-4 font-medium">Progress</th>
                      <th className="py-2.5 px-4 font-medium text-right">ETA (UTC)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {upcomingArrivals.map((sh) => (
                      <tr
                        key={sh.id}
                        onClick={() => openShipmentDrawer(sh.id)}
                        className="hover:bg-[var(--bg-secondary)]/60 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono font-medium text-[var(--accent-primary)]">{sh.id}</td>
                        <td className="py-2.5 px-4 text-[var(--text-primary)]">
                          {sh.origin.code} → {sh.destination.code}
                        </td>
                        <td className="py-2.5 px-4 text-[var(--text-secondary)]">{sh.mode}</td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                              <div className="h-full bg-[var(--accent-primary)]" style={{ width: `${sh.progress}%` }} />
                            </div>
                            <span className="font-mono tabular-nums text-[11px] text-[var(--text-secondary)]">
                              {sh.progress}%
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-right text-[var(--text-secondary)]">
                          {sh.eta.slice(5, 16).replace('T', ' ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Warehouse Capacity Bars (5 cols) */}
            <div className="lg:col-span-5 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Warehouse Utilization Hotspots
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)]">Top 6 global hubs by pallet saturation</p>
                </div>
                <Link to="/app/warehouses" className="text-xs text-[var(--accent-primary)] hover:underline">
                  Digital Twin →
                </Link>
              </div>
              <div className="space-y-3">
                {[...warehouses]
                  .sort((a, b) => b.utilizationPct - a.utilizationPct)
                  .slice(0, 6)
                  .map((w) => {
                    const barColor =
                      w.utilizationPct >= 90
                        ? 'bg-[var(--status-critical)]'
                        : w.utilizationPct >= 82
                        ? 'bg-[var(--status-warning)]'
                        : 'bg-[var(--accent-primary)]';
                    return (
                      <div key={w.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-primary)] truncate">
                            <span className="font-mono text-[var(--text-muted)] mr-2">{w.code}</span>
                            {w.name}
                          </span>
                          <span className="font-mono tabular-nums text-[var(--text-primary)] shrink-0 ml-2">
                            {w.utilizationPct}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                          <div className={`h-full ${barColor}`} style={{ width: `${w.utilizationPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
