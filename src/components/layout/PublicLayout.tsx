import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Sun, Moon, ArrowUpRight } from 'lucide-react';
import { AtlasLogo } from '../ui/AtlasLogo';
import { useAtlasStore } from '../../store/useAtlasStore';
import { SOLUTIONS_DATA, INDUSTRIES_DATA } from '../../data/publicContent';

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMega, setOpenMega] = useState<'solutions' | 'industries' | null>(null);
  const theme = useAtlasStore((s) => s.theme);
  const toggleTheme = useAtlasStore((s) => s.toggleTheme);
  const location = useLocation();

  const closeMenus = () => {
    setOpenMega(null);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Corporate Public Navigation */}
      <header
        className="sticky top-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/92 backdrop-blur-md"
        onMouseLeave={() => setOpenMega(null)}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" onClick={closeMenus} aria-label="ATLAS Home" className="shrink-0">
            <AtlasLogo />
          </Link>

          {/* Zone 2: Primary navigation links (single-line, clean typography) */}
          <nav className="hidden lg:flex items-center gap-6 text-sm text-[var(--text-secondary)]" aria-label="Primary">
            <Link
              to="/platform"
              onClick={closeMenus}
              className={`hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/platform' ? 'text-[var(--text-primary)] font-medium' : ''
              }`}
            >
              Platform
            </Link>

            <div className="relative">
              <button
                type="button"
                onMouseEnter={() => setOpenMega('solutions')}
                onClick={() => setOpenMega(openMega === 'solutions' ? null : 'solutions')}
                aria-expanded={openMega === 'solutions'}
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Solutions
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onMouseEnter={() => setOpenMega('industries')}
                onClick={() => setOpenMega(openMega === 'industries' ? null : 'industries')}
                aria-expanded={openMega === 'industries'}
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Industries
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <Link
              to="/network"
              onClick={closeMenus}
              className={`hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/network' ? 'text-[var(--text-primary)] font-medium' : ''
              }`}
            >
              Network
            </Link>

            <Link
              to="/track"
              onClick={closeMenus}
              className={`hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/track' ? 'text-[var(--text-primary)] font-medium' : ''
              }`}
            >
              Track Shipment
            </Link>

            <Link
              to="/resources"
              onClick={closeMenus}
              className={`hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname.startsWith('/resources') ? 'text-[var(--text-primary)] font-medium' : ''
              }`}
            >
              Resources
            </Link>

            <Link
              to="/pricing"
              onClick={closeMenus}
              className={`hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/pricing' ? 'text-[var(--text-primary)] font-medium' : ''
              }`}
            >
              Pricing
            </Link>
          </nav>

          {/* Zone 3: Theme, Sign In, Primary Demo Action */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="p-2 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/login"
              onClick={closeMenus}
              className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
            <Link
              to="/app"
              onClick={closeMenus}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              Explore Demo
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="p-2 rounded text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mega Menu Dropdown */}
        {openMega && (
          <div className="hidden lg:block border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-xl">
            <div className="max-w-[1360px] mx-auto px-8 py-6">
              {openMega === 'solutions' ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-mono text-[var(--text-muted)]">MULTI-MODAL SOLUTIONS</p>
                    <Link
                      to="/solutions"
                      onClick={closeMenus}
                      className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      View all 9 solutions →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-x-6 gap-y-3">
                    {SOLUTIONS_DATA.map((sol) => (
                      <Link
                        key={sol.slug}
                        to={`/solutions/${sol.slug}`}
                        onClick={closeMenus}
                        className="group p-2.5 rounded hover:bg-[var(--bg-secondary)] transition-colors"
                      >
                        <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                          {sol.title}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">
                          {sol.summary}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-mono text-[var(--text-muted)]">INDUSTRY VERTICALS</p>
                    <Link
                      to="/industries"
                      onClick={closeMenus}
                      className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      Explore all industries →
                    </Link>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {INDUSTRIES_DATA.map((ind) => (
                      <Link
                        key={ind.slug}
                        to={`/industries/${ind.slug}`}
                        onClick={closeMenus}
                        className="group p-2.5 rounded hover:bg-[var(--bg-secondary)] transition-colors"
                      >
                        <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                          {ind.title}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                          {ind.summary}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: 'Platform', to: '/platform' },
                { label: 'Solutions', to: '/solutions' },
                { label: 'Industries', to: '/industries' },
                { label: 'Global Network', to: '/network' },
                { label: 'Track Shipment', to: '/track' },
                { label: 'Resources', to: '/resources' },
                { label: 'Pricing', to: '/pricing' },
                { label: 'About ATLAS', to: '/about' },
                { label: 'Help Center', to: '/help' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenus}
                  className="px-3 py-2.5 rounded text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <Link
                to="/login"
                onClick={closeMenus}
                className="flex-1 text-center px-4 py-2.5 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)]"
              >
                Sign In
              </Link>
              <Link
                to="/app"
                onClick={closeMenus}
                className="flex-1 text-center px-4 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]"
              >
                Explore Demo
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Public Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-[var(--border-subtle)]">
            <div className="col-span-2 md:col-span-1">
              <AtlasLogo />
              <p className="text-xs text-[var(--text-secondary)] mt-4 leading-relaxed max-w-xs">
                Global movement. Absolute visibility. Interactive demonstration showcase for enterprise geospatial logistics.
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)] mt-4">
                DEMO ENVIRONMENT · SIMULATED DATA
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">Platform</h3>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li><Link to="/platform" className="hover:text-[var(--text-primary)]">Platform Overview</Link></li>
                <li><Link to="/app" className="hover:text-[var(--text-primary)]">Command Center Demo</Link></li>
                <li><Link to="/network" className="hover:text-[var(--text-primary)]">Global Network</Link></li>
                <li><Link to="/track" className="hover:text-[var(--text-primary)]">Public Tracking</Link></li>
                <li><Link to="/pricing" className="hover:text-[var(--text-primary)]">Illustrative Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">Solutions</h3>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li><Link to="/solutions/ocean-freight" className="hover:text-[var(--text-primary)]">Ocean Freight</Link></li>
                <li><Link to="/solutions/air-freight" className="hover:text-[var(--text-primary)]">Air Freight</Link></li>
                <li><Link to="/solutions/rail-logistics" className="hover:text-[var(--text-primary)]">Rail Logistics</Link></li>
                <li><Link to="/solutions/warehouse-management" className="hover:text-[var(--text-primary)]">Warehouse Digital Twin</Link></li>
                <li><Link to="/industries" className="hover:text-[var(--text-primary)]">Industry Verticals</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">Company & Help</h3>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li><Link to="/about" className="hover:text-[var(--text-primary)]">About ATLAS</Link></li>
                <li><Link to="/resources" className="hover:text-[var(--text-primary)]">Blog & Resources</Link></li>
                <li><Link to="/help" className="hover:text-[var(--text-primary)]">Help Center</Link></li>
                <li><Link to="/request-demo" className="hover:text-[var(--text-primary)]">Request a Demo</Link></li>
                <li><Link to="/contact" className="hover:text-[var(--text-primary)]">Contact Sales</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">Governance</h3>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li><Link to="/status" className="hover:text-[var(--text-primary)]">System Status</Link></li>
                <li><Link to="/privacy" className="hover:text-[var(--text-primary)]">Privacy Policy (Demo)</Link></li>
                <li><Link to="/terms" className="hover:text-[var(--text-primary)]">Terms of Service (Demo)</Link></li>
                <li><Link to="/accessibility" className="hover:text-[var(--text-primary)]">Accessibility Statement</Link></li>
                <li><Link to="/maintenance" className="hover:text-[var(--text-primary)]">Maintenance Window</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
            <p>© 2026 ATLAS Global Logistics Showcase. All metrics, shipments, and legal texts are demonstration data.</p>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="hover:text-[var(--text-primary)]">Cookie Preferences</Link>
              <Link to="/login" className="hover:text-[var(--text-primary)]">Operator Sign In</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
