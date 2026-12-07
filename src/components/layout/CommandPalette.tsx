import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Compass,
  Package,
  Warehouse as WarehouseIcon,
  Sun,
  Moon,
  Monitor,
  ArrowRight,
} from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';

const APP_PAGES = [
  { label: 'Operations Command Center', path: '/app', group: 'Workspace' },
  { label: 'Global Shipment Tracking', path: '/app/tracking', group: 'Workspace' },
  { label: 'Shipment Management', path: '/app/shipments', group: 'Workspace' },
  { label: 'Fleet Management', path: '/app/fleet', group: 'Workspace' },
  { label: 'Warehouse Management (Digital Twin)', path: '/app/warehouses', group: 'Workspace' },
  { label: 'Inventory Management', path: '/app/inventory', group: 'Workspace' },
  { label: 'Orders & Fulfillment (Kanban)', path: '/app/orders', group: 'Workspace' },
  { label: 'Route Optimization', path: '/app/routes', group: 'Workspace' },
  { label: 'Supply Chain Network Topology', path: '/app/network', group: 'Workspace' },
  { label: 'Suppliers & Procurement', path: '/app/suppliers', group: 'Workspace' },
  { label: 'Analytics & Carbon Intelligence', path: '/app/analytics', group: 'Workspace' },
  { label: 'Risk & Disruption Monitoring', path: '/app/risks', group: 'Workspace' },
  { label: 'ATLAS Intelligence Copilot', path: '/app/intelligence', group: 'Workspace' },
  { label: 'Notifications Center', path: '/app/notifications', group: 'Workspace' },
  { label: 'Settings & User Profile', path: '/app/settings', group: 'Workspace' },
  { label: 'Public Corporate Website', path: '/', group: 'Public' },
];

export function CommandPalette() {
  const open = useAtlasStore((s) => s.commandPaletteOpen);
  const setOpen = useAtlasStore((s) => s.setCommandPaletteOpen);
  const shipments = useAtlasStore((s) => s.shipments);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const theme = useAtlasStore((s) => s.theme);
  const toggleTheme = useAtlasStore((s) => s.toggleTheme);
  const missionControlMode = useAtlasStore((s) => s.missionControlMode);
  const setMissionControlMode = useAtlasStore((s) => s.setMissionControlMode);
  const openShipmentDrawer = useAtlasStore((s) => s.openShipmentDrawer);

  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useAtlasStore.getState().commandPaletteOpen);
      } else if (e.key === 'Escape' && useAtlasStore.getState().commandPaletteOpen) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedPages = APP_PAGES.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || p.path.toLowerCase().includes(q)
    ).slice(0, 7);

    const matchedShipments = shipments
      .filter(
        (s) =>
          !q
            ? false
            : s.id.toLowerCase().includes(q) ||
              s.origin.code.toLowerCase().includes(q) ||
              s.destination.code.toLowerCase().includes(q) ||
              s.carrier.toLowerCase().includes(q) ||
              s.cargoType.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedWarehouses = warehouses
      .filter(
        (w) =>
          !q
            ? false
            : w.name.toLowerCase().includes(q) ||
              w.code.toLowerCase().includes(q) ||
              w.city.toLowerCase().includes(q)
      )
      .slice(0, 4);

    return { matchedPages, matchedShipments, matchedWarehouses };
  }, [query, shipments, warehouses]);

  if (!open) return null;

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, shipment IDs (e.g. ATL-2026-0001), or hubs (e.g. SIN)..."
            aria-label="Command palette search"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {/* Quick Actions */}
          <div>
            <p className="px-2.5 py-1 text-[11px] font-mono text-[var(--text-muted)]">Quick Actions</p>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-[var(--text-primary)] rounded hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> : <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />}
                  Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">Theme</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMissionControlMode(!missionControlMode);
                  setOpen(false);
                  navigate('/app');
                }}
                className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-[var(--text-primary)] rounded hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Monitor className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                  {missionControlMode ? 'Exit Mission Control Mode' : 'Enter Mission Control Mode'}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">Display</span>
              </button>
            </div>
          </div>

          {results.matchedShipments.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-mono text-[var(--text-muted)]">Shipments</p>
              {results.matchedShipments.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openShipmentDrawer(s.id);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Package className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                    <span className="font-mono text-[var(--text-primary)]">{s.id}</span>
                    <span className="text-[var(--text-secondary)] truncate">
                      {s.origin.code} → {s.destination.code} · {s.cargoType}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0 ml-2">{s.status}</span>
                </button>
              ))}
            </div>
          )}

          {results.matchedWarehouses.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-mono text-[var(--text-muted)]">Warehouses</p>
              {results.matchedWarehouses.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => go(`/app/warehouses?hub=${w.id}`)}
                  className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <WarehouseIcon className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                    <span className="font-mono text-[var(--text-primary)]">{w.code}</span>
                    <span className="text-[var(--text-secondary)]">{w.name}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">{w.utilizationPct}%</span>
                </button>
              ))}
            </div>
          )}

          <div>
            <p className="px-2.5 py-1 text-[11px] font-mono text-[var(--text-muted)]">Navigation</p>
            {results.matchedPages.map((p) => (
              <button
                key={p.path}
                type="button"
                onClick={() => go(p.path)}
                className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-[var(--text-primary)] rounded hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Compass className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  {p.label}
                </span>
                <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] bg-[var(--bg-secondary)]">
          <span>Type a shipment ID, warehouse code, or page</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
