import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AtlasLogo } from '../ui/AtlasLogo';
import { ATLAS_IMAGES } from '../../data/assets';
import { AtlasImage } from '../ui/Primitives';

export function AuthLayout() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Left architectural showcase column */}
      <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-hidden">
        <AtlasImage
          src={ATLAS_IMAGES.aboutControlCenter}
          alt="ATLAS Operations Studio overlooking maritime terminal"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080D14] via-[#080D14]/75 to-[#080D14]/60" />

        <div className="relative z-10">
          <Link to="/" aria-label="Return to ATLAS home">
            <AtlasLogo className="text-white" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <p className="text-xs font-mono text-[#35E5C3]">GLOBAL LOGISTICS OPERATING PLATFORM</p>
          <h2 className="font-display text-3xl font-semibold text-white leading-tight text-balance">
            Global movement. Absolute visibility.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            Centralize multi-modal shipments, warehouse digital twins, fleet telemetry, and disruption mitigation in one workspace.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 text-xs">
            <div>
              <p className="font-mono text-lg font-semibold text-white tabular-nums">12,846</p>
              <p className="text-slate-400">Modeled Shipments</p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-white tabular-nums">12 Hubs</p>
              <p className="text-slate-400">Digital Twins</p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-[#35E5C3] tabular-nums">96.4%</p>
              <p className="text-slate-400">On-Time Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right form viewport */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </Link>
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 whitespace-nowrap"
          >
            Explore Live Demo
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-10">
          <div className="lg:hidden mb-6">
            <AtlasLogo />
          </div>
          <Outlet />
        </div>

        <p className="text-xs text-[var(--text-muted)] text-center">
          Demo Authentication Environment · No real account or backend required
        </p>
      </div>
    </div>
  );
}
