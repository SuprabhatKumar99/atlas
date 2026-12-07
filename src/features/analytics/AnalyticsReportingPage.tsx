import { useMemo, useState } from 'react';
import { Download, Leaf } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { useAtlasStore } from '../../store/useAtlasStore';
import { formatCurrency, PageHeader } from '../../components/ui/Primitives';
import { serializeToCsv, triggerCsvDownload } from '../../utils/logisticsLogic';

export function AnalyticsReportingPage() {
  const analytics = useAtlasStore((s) => s.analytics);
  const shipments = useAtlasStore((s) => s.shipments);
  const [rangeDays, setRangeDays] = useState<30 | 60 | 90>(90);

  const slice = useMemo(() => analytics.slice(-rangeDays), [analytics, rangeDays]);

  const summary = useMemo(() => {
    const totalShipments = slice.reduce((s, d) => s + d.shipments, 0);
    const totalRev = slice.reduce((s, d) => s + d.revenueUsd, 0);
    const totalExp = slice.reduce((s, d) => s + d.expenditureUsd, 0);
    const totalCarbon = slice.reduce((s, d) => s + d.carbonTons, 0);
    const avgOtd = (slice.reduce((s, d) => s + d.onTimePct, 0) / Math.max(1, slice.length)).toFixed(1);
    const avgCost = Math.round(totalExp / Math.max(1, totalShipments));
    return { totalShipments, totalRev, totalExp, totalCarbon: Math.round(totalCarbon), avgOtd, avgCost };
  }, [slice]);

  // Mode carbon breakdown for Signature Feature F: Carbon Intelligence
  const carbonByMode = useMemo(() => {
    const map = new Map<string, { mode: string; co2Tons: number; shipments: number; avgCost: number }>();
    shipments.forEach((s) => {
      const cur = map.get(s.mode) ?? { mode: s.mode, co2Tons: 0, shipments: 0, avgCost: 0 };
      cur.co2Tons += s.co2Kg / 1000;
      cur.shipments += 1;
      cur.avgCost += s.costUsd;
      map.set(s.mode, cur);
    });
    return Array.from(map.values()).map((x) => ({
      mode: x.mode,
      co2Tons: Number(x.co2Tons.toFixed(1)),
      avgCost: Math.round(x.avgCost / Math.max(1, x.shipments)),
    }));
  }, [shipments]);

  // Scatter plot: shipment cost vs CO2 footprint
  const scatterData = useMemo(
    () =>
      shipments.slice(0, 55).map((s) => ({
        id: s.id,
        cost: s.costUsd,
        co2: s.co2Kg,
        weight: Math.round(s.weightKg / 1000),
      })),
    [shipments]
  );

  // Carrier performance radar
  const carrierRadar = [
    { metric: 'On-Time', Ocean: 94, Air: 98, Rail: 95, Road: 93 },
    { metric: 'Cost Eff.', Ocean: 95, Air: 52, Rail: 88, Road: 74 },
    { metric: 'Low Carbon', Ocean: 92, Air: 34, Rail: 89, Road: 61 },
    { metric: 'Capacity', Ocean: 98, Air: 68, Rail: 84, Road: 78 },
    { metric: 'Customs', Ocean: 88, Air: 96, Rail: 91, Road: 89 },
  ];

  const handleExport = () => {
    const headers = ['Date', 'Shipments', 'OnTime %', 'Revenue USD', 'Expenditure USD', 'Cost/Shipment', 'Carbon Tons', 'Warehouse Eff %'];
    const rows = slice.map((d) => [
      d.date,
      d.shipments,
      d.onTimePct,
      d.revenueUsd,
      d.expenditureUsd,
      d.costPerShipmentUsd,
      d.carbonTons,
      d.warehouseEfficiencyPct,
    ]);
    triggerCsvDownload(`atlas-analytics-${rangeDays}d.csv`, serializeToCsv(headers, rows));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="INTELLIGENCE & BI · CARBON INTELLIGENCE"
        title="Analytics & Reporting"
        description="Consistent 90-day operational financials, carrier benchmarks, demand forecasting, and Scope 3 Carbon Intelligence."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex p-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              {([30, 60, 90] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  className={`px-3 py-1.5 text-xs font-mono rounded cursor-pointer ${
                    rangeDays === days ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        }
      />

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Modeled Revenue ({rangeDays}d)</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {formatCurrency(summary.totalRev, true)}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Logistics Expenditure</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {formatCurrency(summary.totalExp, true)}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">Avg Cost / Shipment</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-secondary)] mt-1">
            {formatCurrency(summary.avgCost)}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)]">On-Time Delivery Avg</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)] mt-1">
            {summary.avgOtd}%
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
            <Leaf className="w-3 h-3 text-[var(--status-success)]" /> Carbon Footprint
          </p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-success)] mt-1">
            {summary.totalCarbon.toLocaleString()} t
          </p>
        </div>
      </div>

      {/* Row 1: Revenue vs Expenditure + Stacked Mode Volume */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-1">
            Revenue vs. Logistics Expenditure Trend
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mb-4">Daily modeled freight revenue and operational spend (USD)</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={slice}>
                <XAxis dataKey="date" tickFormatter={(v) => String(v).slice(5)} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={48} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', fontSize: 11, borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="revenueUsd" name="Revenue" stroke="#35E5C3" fill="#35E5C3" fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="expenditureUsd" name="Expenditure" stroke="#4D91FF" fill="#4D91FF" fillOpacity={0.14} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-1">
            Transportation Mode Mix (Last 14d)
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mb-4">Stacked daily volume across Ocean, Road, Rail, and Air</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={slice.slice(-14)}>
                <XAxis dataKey="date" tickFormatter={(v) => String(v).slice(8)} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={32} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', fontSize: 11, borderRadius: 6 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="oceanVolume" stackId="a" fill="#4D91FF" name="Ocean" />
                <Bar dataKey="roadVolume" stackId="a" fill="#F5B942" name="Road" />
                <Bar dataKey="railVolume" stackId="a" fill="#A78BFA" name="Rail" />
                <Bar dataKey="airVolume" stackId="a" fill="#35E5C3" name="Air" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Demand Forecast + Carrier Radar + Carbon Intelligence Scatter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-1">
            Shipment Volume vs. Demand Forecast
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mb-3">Actual modeled daily volume against rolling forecast</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={slice.slice(-30)}>
                <XAxis dataKey="date" tickFormatter={(v) => String(v).slice(5)} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={34} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', fontSize: 11, borderRadius: 6 }} />
                <Line type="monotone" dataKey="shipments" stroke="#35E5C3" strokeWidth={2} dot={false} name="Actual" />
                <Line type="monotone" dataKey="demandForecast" stroke="#F5B942" strokeWidth={1.6} strokeDasharray="4 4" dot={false} name="Forecast" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-1">
            Mode Performance Radar
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mb-2">Multi-axis index comparing Ocean, Air, and Rail</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={carrierRadar}>
                <PolarGrid stroke="var(--border-subtle)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <Radar name="Ocean" dataKey="Ocean" stroke="#4D91FF" fill="#4D91FF" fillOpacity={0.2} />
                <Radar name="Rail" dataKey="Rail" stroke="#35E5C3" fill="#35E5C3" fillOpacity={0.2} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', fontSize: 11, borderRadius: 6 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-1">
            Carbon Intelligence: Cost vs. CO2 Scatter
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mb-2">Individual shipment cost (USD) against emissions (kg CO2)</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <XAxis type="number" dataKey="cost" name="Cost" unit="$" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis type="number" dataKey="co2" name="CO2" unit="kg" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={44} />
                <ZAxis type="number" dataKey="weight" range={[30, 140]} name="Weight (t)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', fontSize: 11, borderRadius: 6 }} />
                <Scatter data={scatterData} fill="#22C55E" fillOpacity={0.75} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Carbon Intelligence Summary Strip */}
      <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Carbon Intelligence — Emissions by Transportation Mode
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">Aggregated from all 250 active demonstration shipments</p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {carbonByMode.map((m) => (
            <div key={m.mode} className="p-4 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
              <p className="text-xs font-mono text-[var(--text-muted)]">{m.mode.toUpperCase()}</p>
              <p className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
                {m.co2Tons.toLocaleString()} t CO2e
              </p>
              <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5">
                Avg freight cost: {formatCurrency(m.avgCost)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
