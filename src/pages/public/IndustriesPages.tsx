import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { INDUSTRIES_DATA } from '../../data/publicContent';

export function IndustriesIndexPage() {
  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono text-[var(--accent-primary)]">INDUSTRY VERTICALS</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)] text-balance">
          Built for high-stakes global supply chains
        </h1>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
          Explore how ATLAS adapts cold-chain compliance, safety-stock balancing, and intermodal routing across eight enterprise sectors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {INDUSTRIES_DATA.map((ind) => (
          <Link
            key={ind.slug}
            to={`/industries/${ind.slug}`}
            className="group p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {ind.title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">{ind.summary}</p>
            </div>
            <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="font-mono text-[var(--accent-primary)]">{ind.useCaseMetric}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] shrink-0" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function IndustryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const industry = INDUSTRIES_DATA.find((i) => i.slug === slug) ?? INDUSTRIES_DATA[0];

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <Link to="/industries" className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
        <ArrowLeft className="w-3.5 h-3.5" />
        All Industries
      </Link>

      <div className="space-y-4 max-w-3xl">
        <p className="text-xs font-mono text-[var(--accent-primary)]">INDUSTRY SOLUTION · {industry.title.toUpperCase()}</p>
        <h1 className="font-display text-4xl font-bold text-[var(--text-primary)]">{industry.title} Logistics</h1>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed">{industry.summary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs font-mono text-[var(--status-warning)]">OPERATIONAL CHALLENGE</p>
          <p className="text-sm text-[var(--text-primary)] mt-2 leading-relaxed">{industry.challenge}</p>
        </div>
        <div className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs font-mono text-[var(--accent-primary)]">ATLAS ARCHITECTURE</p>
          <p className="text-sm text-[var(--text-primary)] mt-2 leading-relaxed">{industry.solution}</p>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-mono text-[var(--text-muted)]">ILLUSTRATIVE USE CASE BENCHMARK</p>
          <p className="font-display text-2xl font-semibold text-[var(--accent-primary)]">{industry.useCaseMetric}</p>
          <p className="text-sm text-[var(--text-secondary)]">{industry.useCaseDetail}</p>
        </div>
        <div className="space-y-2">
          {industry.capabilities.map((c) => (
            <p key={c} className="flex items-center gap-2 text-xs text-[var(--text-primary)]">
              <Check className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
              {c}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/app" className="px-5 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]">
          Explore Industry Workflows in Demo
        </Link>
        <Link to="/request-demo" className="px-5 py-2.5 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)]">
          Speak with Solutions Team
        </Link>
      </div>
    </div>
  );
}
