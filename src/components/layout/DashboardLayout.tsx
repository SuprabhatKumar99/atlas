import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe2,
  Package,
  Truck,
  Warehouse,
  Boxes,
  ClipboardList,
  Route,
  Network,
  Building2,
  BarChart3,
  ShieldAlert,
  Sparkles,
  Bell,
  Settings,
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Monitor,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { AtlasLogo } from '../ui/AtlasLogo';
import { useAtlasStore } from '../../store/useAtlasStore';
import { ATLAS_IMAGES } from '../../data/assets';
import { AtlasImage } from '../ui/Primitives';
import { CommandPalette } from './CommandPalette';
import { ShipmentDetailDrawer } from './ShipmentDetailDrawer';
import { SupplyChainXRayModal } from './SupplyChainXRayModal';

const NAV_GROUPS = [
  {
    label: 'Command',
    items: [
      { label: 'Command Center', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'Global Tracking', to: '/app/tracking', icon: Globe2 },
      { label: 'ATLAS Intelligence', to: '/app/intelligence', icon: Sparkles },
    ],
  },
  {
    label: 'Execution',
    items: [
      { label: 'Shipments', to: '/app/shipments', icon: Package },
      { label: 'Fleet', to: '/app/fleet', icon: Truck },
      { label: 'Warehouses', to: '/app/warehouses', icon: Warehouse },
      { label: 'Inventory', to: '/app/inventory', icon: Boxes },
      { label: 'Orders & Fulfillment', to: '/app/orders', icon: ClipboardList },
    ],
  },
  {
    label: 'Network & Planning',
    items: [
      { label: 'Route Optimization', to: '/app/routes', icon: Route },
      { label: 'Supply Chain Network', to: '/app/network', icon: Network },
      { label: 'Suppliers', to: '/app/suppliers', icon: Building2 },
    ],
  },
  {
    label: 'Intelligence & Risk',
    items: [
      { label: 'Analytics & Carbon', to: '/app/analytics', icon: BarChart3 },
      { label: 'Risk Monitoring', to: '/app/risks', icon: ShieldAlert },
      { label: 'Notifications', to: '/app/notifications', icon: Bell },
      { label: 'Settings', to: '/app/settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  '/app': 'Operations Command Center',
  '/app/tracking': 'Global Shipment Tracking',
  '/app/shipments': 'Shipment Management',
  '/app/fleet': 'Fleet Management',
  '/app/warehouses': 'Warehouse Digital Twin',
  '/app/inventory': 'Inventory Management',
  '/app/orders': 'Orders & Fulfillment',
  '/app/routes': 'Route Optimization',
  '/app/network': 'Supply Chain Network',
  '/app/suppliers': 'Suppliers & Procurement',
  '/app/analytics': 'Analytics & Reporting',
  '/app/risks': 'Risk & Disruption Monitoring',
  '/app/intelligence': 'ATLAS Intelligence',
  '/app/notifications': 'Notifications Center',
  '/app/settings': 'Settings & Profile',
};

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useAtlasStore((s) => s.theme);
  const toggleTheme = useAtlasStore((s) => s.toggleTheme);
  const user = useAtlasStore((s) => s.user);
  const signOut = useAtlasStore((s) => s.signOut);
  const sidebarCollapsed = useAtlasStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useAtlasStore((s) => s.setSidebarCollapsed);
  const missionControlMode = useAtlasStore((s) => s.missionControlMode);
  const setMissionControlMode = useAtlasStore((s) => s.setMissionControlMode);
  const setCommandPaletteOpen = useAtlasStore((s) => s.setCommandPaletteOpen);
  const notifications = useAtlasStore((s) => s.notifications);
  const pushLivePulseEvent = useAtlasStore((s) => s.pushLivePulseEvent);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [utcNow, setUtcNow] = useState(() => new Date().toISOString().slice(11, 19) + ' UTC');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Operations';

  // Live UTC clock + subtle simulated operational updates
  useEffect(() => {
    const clock = window.setInterval(() => {
      setUtcNow(new Date().toISOString().slice(11, 19) + ' UTC');
    }, 1000);
    const pulse = window.setInterval(() => {
      pushLivePulseEvent();
    }, 18000);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(pulse);
    };
  }, [pushLivePulseEvent]);

  // Escape exits Mission Control Mode
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && missionControlMode) {
        setMissionControlMode(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [missionControlMode, setMissionControlMode]);

  return (
    <div className="min-h-screen flex bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Desktop Collapsible Sidebar (hidden in Mission Control Mode) */}
      {!missionControlMode && (
        <aside
          aria-label="Workspace Navigation"
          className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-[68px]' : 'w-[248px]'
          }`}
        >
          <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
            <Link to="/app" aria-label="ATLAS Command Center">
              <AtlasLogo compact={sidebarCollapsed} />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                {!sidebarCollapsed && (
                  <p className="px-2.5 mb-1.5 text-[11px] font-mono text-[var(--text-muted)]">
                    {group.label}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          title={sidebarCollapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-2.5 py-2 rounded text-xs font-medium transition-colors ${
                              isActive
                                ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-subtle)]'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60 border border-transparent'
                            } ${sidebarCollapsed ? 'justify-center' : ''}`
                          }
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          {!sidebarCollapsed && item.to === '/app/notifications' && unreadCount > 0 && (
                            <span className="ml-auto font-mono text-[11px] text-[var(--accent-primary)] tabular-nums">
                              {unreadCount}
                            </span>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Footer link back to corporate website */}
          <div className="p-3 border-t border-[var(--border-subtle)] space-y-1">
            <Link
              to="/"
              title="Public Website"
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] ${
                sidebarCollapsed ? 'justify-center' : ''
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>Public Website</span>}
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate('/login');
              }}
              title="Sign Out"
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-xs text-[var(--text-secondary)] hover:text-[var(--status-critical)] hover:bg-[var(--bg-elevated)] cursor-pointer ${
                sidebarCollapsed ? 'justify-center' : ''
              }`}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>
      )}

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[90] lg:hidden flex bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
              <AtlasLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation drawer"
                className="p-1.5 text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="px-2.5 mb-1 text-[11px] font-mono text-[var(--text-muted)]">{group.label}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded text-sm ${
                            isActive
                              ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] font-medium'
                              : 'text-[var(--text-secondary)]'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Operational Header */}
        <header className="sticky top-0 z-40 h-14 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            {!missionControlMode && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 rounded text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            {missionControlMode && <AtlasLogo />}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs min-w-0">
              <span className="text-[var(--text-muted)] hidden sm:inline">ATLAS</span>
              <span aria-hidden="true" className="text-[var(--text-muted)] hidden sm:inline">/</span>
              <span className="font-medium text-[var(--text-primary)] truncate">{pageTitle}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)] hidden xl:inline">·</span>
              <span className="hidden xl:inline font-mono text-[11px] text-[var(--accent-primary)] whitespace-nowrap">
                Demo Environment
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Global Search / Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open global search and command palette"
              className="flex items-center gap-2 px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search shipments, hubs...</span>
              <kbd className="hidden md:inline font-mono text-[10px] text-[var(--text-muted)] ml-2">⌘K</kbd>
            </button>

            {/* UTC Clock */}
            <span className="hidden xl:inline font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
              {utcNow}
            </span>

            {/* Mission Control Toggle */}
            <button
              type="button"
              onClick={() => setMissionControlMode(!missionControlMode)}
              aria-label={missionControlMode ? 'Exit Mission Control Mode' : 'Enter Mission Control Mode'}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                missionControlMode
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{missionControlMode ? 'Exit Mission Control' : 'Mission Control'}</span>
            </button>

            {/* Notifications */}
            <Link
              to="/app/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative p-2 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--status-critical)]" />
              )}
            </Link>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="p-2 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Profile Link */}
            <Link
              to="/app/settings"
              aria-label="User profile and settings"
              className="flex items-center gap-2 pl-2 border-l border-[var(--border-subtle)]"
            >
              <AtlasImage
                src={ATLAS_IMAGES.opsDirectorAvatar}
                alt={user.name}
                className="w-7 h-7 rounded-full object-cover border border-[var(--border-subtle)]"
              />
              <span className="hidden 2xl:block text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
                {user.name}
              </span>
            </Link>
          </div>
        </header>

        {/* Active Workspace Page */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1680px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Operational Modals & Drawers */}
      <CommandPalette />
      <ShipmentDetailDrawer />
      <SupplyChainXRayModal />
    </div>
  );
}
