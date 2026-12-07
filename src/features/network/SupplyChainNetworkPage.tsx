import { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import type { Region } from '../../data/types';
import { PageHeader, StatusLabel } from '../../components/ui/Primitives';

interface TopologyNode {
  id: string;
  tier: 'Supplier' | 'Manufacturing' | 'Distribution Center' | 'Warehouse' | 'Retailer' | 'Customer';
  name: string;
  region: Region;
  health: 'Optimal' | 'Near Capacity' | 'Congested';
  capacityPct: number;
  dailyFlow: number;
  x: number;
  y: number;
  note: string;
}

const TOPOLOGY_NODES: TopologyNode[] = [
  { id: 'n-sup-1', tier: 'Supplier', name: 'Kestrel Microelectronics', region: 'Asia-Pacific', health: 'Optimal', capacityPct: 74, dailyFlow: 420, x: 70, y: 80, note: 'Wafer & control board upstream supplier (Japan).' },
  { id: 'n-sup-2', tier: 'Supplier', name: 'Vektor Industrial Works', region: 'Europe', health: 'Near Capacity', capacityPct: 86, dailyFlow: 310, x: 70, y: 220, note: 'Precision actuators & EV harnesses (Germany).' },
  { id: 'n-sup-3', tier: 'Supplier', name: 'SinoTech Materials', region: 'Asia-Pacific', health: 'Congested', capacityPct: 94, dailyFlow: 290, x: 70, y: 360, note: 'Lead-time variance +3.4d due to port queue.' },

  { id: 'n-mfg-1', tier: 'Manufacturing', name: 'Busan Assembly Plant', region: 'Asia-Pacific', health: 'Optimal', capacityPct: 78, dailyFlow: 580, x: 255, y: 140, note: 'High-throughput robotics & electronics integration.' },
  { id: 'n-mfg-2', tier: 'Manufacturing', name: 'Hamburg Powertrain Works', region: 'Europe', health: 'Optimal', capacityPct: 81, dailyFlow: 410, x: 255, y: 300, note: 'Automated EV & cold-chain chassis fabrication.' },

  { id: 'n-dc-1', tier: 'Distribution Center', name: 'Singapore Tuas Hub', region: 'Asia-Pacific', health: 'Congested', capacityPct: 94, dailyFlow: 760, x: 455, y: 120, note: 'Primary maritime consolidation bottleneck (94.2% full).' },
  { id: 'n-dc-2', tier: 'Distribution Center', name: 'Rotterdam Europort', region: 'Europe', health: 'Near Capacity', capacityPct: 89, dailyFlow: 690, x: 455, y: 295, note: 'Deep-sea to intermodal rail gateway.' },

  { id: 'n-wh-1', tier: 'Warehouse', name: 'Los Angeles San Pedro', region: 'North America', health: 'Optimal', capacityPct: 77, dailyFlow: 510, x: 655, y: 95, note: 'West Coast fulfillment & cold-chain vault.' },
  { id: 'n-wh-2', tier: 'Warehouse', name: 'Chicago Midwest Rail', region: 'North America', health: 'Optimal', capacityPct: 72, dailyFlow: 430, x: 655, y: 225, note: 'Central intermodal rail cross-dock hub.' },
  { id: 'n-wh-3', tier: 'Warehouse', name: 'Dubai Jebel Ali', region: 'Middle East', health: 'Optimal', capacityPct: 75, dailyFlow: 380, x: 655, y: 355, note: 'EMEA air-sea transfer node.' },

  { id: 'n-ret-1', tier: 'Retailer', name: 'Kestrel Retail Network', region: 'North America', health: 'Optimal', capacityPct: 68, dailyFlow: 490, x: 845, y: 150, note: 'Regional omnichannel retail stores.' },
  { id: 'n-ret-2', tier: 'Retailer', name: 'Helios Medical Group', region: 'Europe', health: 'Optimal', capacityPct: 71, dailyFlow: 360, x: 845, y: 300, note: 'Hospital & cold-chain clinical distributors.' },

  { id: 'n-cus-1', tier: 'Customer', name: 'Global End Customers', region: 'North America', health: 'Optimal', capacityPct: 96, dailyFlow: 850, x: 1020, y: 225, note: '96.4% verified on-time final delivery.' },
];

const EDGES: { from: string; to: string; bottleneck?: boolean }[] = [
  { from: 'n-sup-1', to: 'n-mfg-1' },
  { from: 'n-sup-2', to: 'n-mfg-2' },
  { from: 'n-sup-3', to: 'n-mfg-1', bottleneck: true },
  { from: 'n-mfg-1', to: 'n-dc-1', bottleneck: true },
  { from: 'n-mfg-2', to: 'n-dc-2' },
  { from: 'n-dc-1', to: 'n-wh-1', bottleneck: true },
  { from: 'n-dc-1', to: 'n-wh-3' },
  { from: 'n-dc-2', to: 'n-wh-2' },
  { from: 'n-dc-2', to: 'n-wh-3' },
  { from: 'n-wh-1', to: 'n-ret-1' },
  { from: 'n-wh-2', to: 'n-ret-1' },
  { from: 'n-wh-2', to: 'n-ret-2' },
  { from: 'n-wh-3', to: 'n-ret-2' },
  { from: 'n-ret-1', to: 'n-cus-1' },
  { from: 'n-ret-2', to: 'n-cus-1' },
];

export function SupplyChainNetworkPage() {
  const [regionFilter, setRegionFilter] = useState<Region | 'All'>('All');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedId, setSelectedId] = useState<string>('n-dc-1');

  const activeNode = useMemo(
    () => TOPOLOGY_NODES.find((n) => n.id === selectedId) ?? TOPOLOGY_NODES[0],
    [selectedId]
  );

  const visibleNodeIds = useMemo(
    () =>
      new Set(
        TOPOLOGY_NODES.filter((n) => regionFilter === 'All' || n.region === regionFilter).map((n) => n.id)
      ),
    [regionFilter]
  );

  const nodeById = useMemo(() => new Map(TOPOLOGY_NODES.map((n) => [n.id, n])), []);

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="NETWORK & PLANNING · MULTI-TIER TOPOLOGY"
        title="Supply Chain Network"
        description="Interactive node-dependency graph tracing flow capacity and bottlenecks from Supplier to End Customer."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Asia-Pacific', 'Europe', 'North America', 'Middle East'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegionFilter(r)}
                className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                  regionFilter === r
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Interactive SVG Network Topology */}
        <div className="xl:col-span-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="font-mono text-[var(--text-muted)]">
              SUPPLIER → MANUFACTURING → DISTRIBUTION → WAREHOUSE → RETAILER → CUSTOMER
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in network topology"
                className="p-1.5 rounded border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out network topology"
                className="p-1.5 rounded border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="Reset network viewport"
                className="p-1.5 rounded border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto bg-[var(--bg-main)] p-4">
            <svg
              viewBox="0 0 1120 440"
              className="w-full min-w-[780px] h-[440px]"
              role="img"
              aria-label="Interactive supply chain network topology diagram"
            >
              <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                {/* Tier Column Headers */}
                {[
                  { label: '01. SUPPLIER', x: 70 },
                  { label: '02. MFG', x: 255 },
                  { label: '03. DIST. HUB', x: 455 },
                  { label: '04. WAREHOUSE', x: 655 },
                  { label: '05. RETAILER', x: 845 },
                  { label: '06. CUSTOMER', x: 1020 },
                ].map((col) => (
                  <g key={col.label}>
                    <line x1={col.x} y1="36" x2={col.x} y2="415" stroke="var(--border-subtle)" strokeDasharray="3 5" />
                    <text x={col.x} y="24" textAnchor="middle" className="font-mono text-[10px] fill-[var(--text-muted)]">
                      {col.label}
                    </text>
                  </g>
                ))}

                {/* Dependency Flow Edges */}
                {EDGES.map((edge) => {
                  const a = nodeById.get(edge.from);
                  const b = nodeById.get(edge.to);
                  if (!a || !b) return null;
                  const dimmed = !visibleNodeIds.has(a.id) && !visibleNodeIds.has(b.id);
                  const midX = (a.x + b.x) / 2;
                  const d = `M ${a.x + 56} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x - 56} ${b.y}`;
                  return (
                    <path
                      key={edge.from + edge.to}
                      d={d}
                      fill="none"
                      stroke={edge.bottleneck ? '#EF5350' : '#4D91FF'}
                      strokeWidth={edge.bottleneck ? 2.2 : 1.5}
                      strokeOpacity={dimmed ? 0.15 : edge.bottleneck ? 0.85 : 0.55}
                      strokeDasharray="6 6"
                      className="animate-route-dash"
                    />
                  );
                })}

                {/* Interactive Nodes */}
                {TOPOLOGY_NODES.map((node) => {
                  const isSelected = node.id === activeNode.id;
                  const isVisible = visibleNodeIds.has(node.id);
                  const strokeColor = isSelected
                    ? 'var(--accent-primary)'
                    : node.health === 'Congested'
                    ? '#EF5350'
                    : node.health === 'Near Capacity'
                    ? '#F5B942'
                    : 'var(--border-strong)';

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x - 56}, ${node.y - 26})`}
                      opacity={isVisible ? 1 : 0.25}
                      onClick={() => setSelectedId(node.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${node.name} (${node.tier})`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(node.id);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        width="112"
                        height="52"
                        rx="4"
                        fill="var(--bg-elevated)"
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                      <text x="8" y="18" className="text-[10px] font-semibold fill-[var(--text-primary)]">
                        {node.name.length > 15 ? node.name.slice(0, 15) + '…' : node.name}
                      </text>
                      <text x="8" y="34" className="font-mono text-[9px] fill-[var(--text-muted)]">
                        Cap {node.capacityPct}% · {node.dailyFlow}/d
                      </text>
                      <rect x="8" y="40" width="96" height="4" rx="2" fill="var(--bg-secondary)" />
                      <rect
                        x="8"
                        y="40"
                        width={Math.round((node.capacityPct / 100) * 96)}
                        height="4"
                        rx="2"
                        fill={node.health === 'Congested' ? '#EF5350' : node.health === 'Near Capacity' ? '#F5B942' : '#35E5C3'}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* Selected Node Details */}
        <div className="xl:col-span-3 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <div className="pb-3 border-b border-[var(--border-subtle)]">
            <p className="font-mono text-xs text-[var(--accent-primary)]">{activeNode.tier.toUpperCase()}</p>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-1">{activeNode.name}</h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>{activeNode.region}</span>
              <span aria-hidden="true">·</span>
              <StatusLabel status={activeNode.health} />
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeNode.note}</p>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[var(--border-subtle)]">
            <div>
              <p className="text-[var(--text-muted)]">Capacity Load</p>
              <p className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)] mt-0.5">
                {activeNode.capacityPct}%
              </p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Daily Flow</p>
              <p className="font-mono text-base font-semibold tabular-nums text-[var(--accent-primary)] mt-0.5">
                {activeNode.dailyFlow} units
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] text-xs space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">Detected Bottlenecks</p>
            <p className="text-[var(--status-critical)]">• Singapore Tuas Hub (94% saturation)</p>
            <p className="text-[var(--status-warning)]">• SinoTech Materials (+3.4d lead variance)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
