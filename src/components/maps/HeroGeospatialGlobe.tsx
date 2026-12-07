import { useState } from 'react';

interface CorridorNode {
  id: string;
  code: string;
  city: string;
  coordsLabel: string;
  x: number;
  y: number;
  activeShipments: number;
  utilization: string;
}

const NODES: CorridorNode[] = [
  { id: 'lax', code: 'LAX', city: 'Los Angeles', coordsLabel: '33.74° N, 118.27° W', x: 112, y: 176, activeShipments: 1842, utilization: '81.4%' },
  { id: 'ewr', code: 'EWR', city: 'New York / Newark', coordsLabel: '40.66° N, 74.04° W', x: 188, y: 154, activeShipments: 1410, utilization: '76.2%' },
  { id: 'rtm', code: 'RTM', city: 'Rotterdam Europort', coordsLabel: '51.92° N, 4.48° E', x: 312, y: 122, activeShipments: 2390, utilization: '89.5%' },
  { id: 'dxb', code: 'DXB', city: 'Dubai Jebel Ali', coordsLabel: '25.01° N, 55.06° E', x: 398, y: 192, activeShipments: 1284, utilization: '74.8%' },
  { id: 'sin', code: 'SIN', city: 'Singapore Tuas', coordsLabel: '1.26° N, 103.82° E', x: 478, y: 248, activeShipments: 2640, utilization: '94.2%' },
  { id: 'sha', code: 'SHA', city: 'Shanghai Yangshan', coordsLabel: '31.23° N, 121.47° E', x: 506, y: 170, activeShipments: 2180, utilization: '86.4%' },
  { id: 'tyo', code: 'TYO', city: 'Tokyo Bay', coordsLabel: '35.63° N, 139.77° E', x: 548, y: 162, activeShipments: 1100, utilization: '79.1%' },
];

const ARCS = [
  { from: 'lax', to: 'ewr', mode: 'Rail', d: 'M112 176 Q150 144 188 154', color: '#A78BFA' },
  { from: 'ewr', to: 'rtm', mode: 'Ocean', d: 'M188 154 Q252 102 312 122', color: '#4D91FF' },
  { from: 'rtm', to: 'dxb', mode: 'Air', d: 'M312 122 Q364 134 398 192', color: '#35E5C3' },
  { from: 'dxb', to: 'sin', mode: 'Ocean', d: 'M398 192 Q436 238 478 248', color: '#4D91FF' },
  { from: 'sin', to: 'sha', mode: 'Ocean', d: 'M478 248 Q504 214 506 170', color: '#4D91FF' },
  { from: 'sha', to: 'tyo', mode: 'Air', d: 'M506 170 Q530 152 548 162', color: '#35E5C3' },
  { from: 'rtm', to: 'sha', mode: 'Rail', d: 'M312 122 Q418 90 506 170', color: '#F5B942' },
];

export function HeroGeospatialGlobe() {
  const [activeNode, setActiveNode] = useState<CorridorNode>(NODES[2]);

  return (
    <div className="relative w-full h-full min-h-[360px] flex flex-col justify-between bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-md p-5 overflow-hidden">
      {/* Top coordinates metadata line (zero pills) */}
      <div className="flex items-center justify-between gap-4 text-xs font-mono text-[var(--text-secondary)]">
        <span>CORRIDOR TELEMETRY · DEMO NETWORK</span>
        <span className="tabular-nums text-[var(--accent-primary)]">{activeNode.coordsLabel}</span>
      </div>

      {/* Geospatial network visualization */}
      <div className="relative my-3 flex-1 flex items-center justify-center">
        <svg
          viewBox="0 0 640 330"
          className="w-full h-auto max-h-[300px]"
          role="img"
          aria-label="Interactive global logistics network connecting 7 major demonstration corridors"
        >
          <defs>
            <radialGradient id="atlasGlobeHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle meridian grid & horizon circle */}
          <ellipse cx="320" cy="168" rx="285" ry="145" fill="url(#atlasGlobeHalo)" stroke="var(--border-subtle)" strokeWidth="1" />
          <ellipse cx="320" cy="168" rx="210" ry="145" fill="none" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="3 5" />
          <ellipse cx="320" cy="168" rx="115" ry="145" fill="none" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="3 5" />
          <line x1="35" y1="168" x2="605" y2="168" stroke="var(--border-subtle)" strokeWidth="0.75" />
          <line x1="65" y1="112" x2="575" y2="112" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="2 6" />
          <line x1="65" y1="224" x2="575" y2="224" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="2 6" />

          {/* Simplified continental contours */}
          <path
            d="M72 130 L165 110 L208 158 L175 198 L135 206 L94 176 Z"
            fill="var(--map-land)"
            stroke="var(--map-land-stroke)"
            strokeWidth="1"
          />
          <path
            d="M275 94 L358 92 L372 142 L338 164 L286 146 Z"
            fill="var(--map-land)"
            stroke="var(--map-land-stroke)"
            strokeWidth="1"
          />
          <path
            d="M294 166 L362 172 L378 242 L332 276 L296 226 Z"
            fill="var(--map-land)"
            stroke="var(--map-land-stroke)"
            strokeWidth="1"
          />
          <path
            d="M368 106 L532 104 L558 178 L496 226 L442 216 L392 184 Z"
            fill="var(--map-land)"
            stroke="var(--map-land-stroke)"
            strokeWidth="1"
          />
          <path
            d="M466 238 L516 244 L548 282 L494 288 Z"
            fill="var(--map-land)"
            stroke="var(--map-land-stroke)"
            strokeWidth="1"
          />

          {/* Animated shipping routes */}
          {ARCS.map((arc, i) => (
            <g key={arc.from + arc.to}>
              <path
                d={arc.d}
                fill="none"
                stroke={arc.color}
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
              <path
                d={arc.d}
                fill="none"
                stroke={arc.color}
                strokeWidth="1.8"
                strokeDasharray="6 10"
                className="animate-route-dash"
              />
              <circle r="2.8" fill={arc.color}>
                <animateMotion dur={`${5 + i * 0.9}s`} repeatCount="indefinite" path={arc.d} />
              </circle>
            </g>
          ))}

          {/* Interactive corridor nodes */}
          {NODES.map((node) => {
            const isSelected = activeNode.id === node.id;
            return (
              <g
                key={node.id}
                onClick={() => setActiveNode(node)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.city} corridor hub`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveNode(node);
                  }
                }}
              >
                {isSelected && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="13"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="1.2"
                    strokeOpacity="0.6"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isSelected ? '5.5' : '4'}
                  fill={isSelected ? 'var(--accent-primary)' : 'var(--accent-secondary)'}
                  stroke="var(--bg-main)"
                  strokeWidth="1.5"
                />
                <text
                  x={node.x}
                  y={node.y - 10}
                  textAnchor="middle"
                  className="font-mono text-[10px] fill-[var(--text-primary)] select-none"
                >
                  {node.code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Hub Inspection Strip */}
      <div className="grid grid-cols-3 gap-4 pt-3.5 border-t border-[var(--border-subtle)]">
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Selected Hub</p>
          <p className="text-sm font-medium text-[var(--text-primary)] truncate">
            {activeNode.city}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Active Consignments</p>
          <p className="text-sm font-mono tabular-nums font-medium text-[var(--text-primary)]">
            {activeNode.activeShipments.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Hub Utilization</p>
          <p className="text-sm font-mono tabular-nums font-medium text-[var(--accent-primary)]">
            {activeNode.utilization}
          </p>
        </div>
      </div>
    </div>
  );
}
