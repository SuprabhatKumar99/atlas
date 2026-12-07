import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SOLUTIONS_DATA } from '../../data/publicContent';
import { AtlasImage } from '../../components/ui/Primitives';

export function SolutionsIndexPage() {
  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono text-[var(--accent-primary)]">LOGISTICS SOLUTIONS</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)] text-balance">
          Nine specialized capabilities on one shared data model
        </h1>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
          From deep-sea maritime lanes and wide-body air cargo to automated high-bay warehousing and last-mile delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SOLUTIONS_DATA.map((sol) => (
          <Link
            key={sol.slug}
            to={`/solutions/${sol.slug}`}
            className="group rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
          >
            {sol.image && (
              <div className="h-44 overflow-hidden border-b border-[var(--border-subtle)]">
                <AtlasImage
                  src={sol.image}
                  alt={sol.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            )}
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[var(--text-muted)]">{sol.kicker}</p>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors mt-1.5">
                  {sol.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">{sol.summary}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="font-mono text-[var(--text-primary)]">{sol.metrics[0]?.value} · {sol.metrics[0]?.label}</span>
                <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SolutionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const solution = SOLUTIONS_DATA.find((s) => s.slug === slug) ?? SOLUTIONS_DATA[0];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <Link to="/solutions" className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
        <ArrowLeft className="w-3.5 h-3.5" />
        All Solutions
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-mono text-[var(--accent-primary)]">{solution.kicker}</p>
          <h1 className="font-display text-4xl font-bold text-[var(--text-primary)] text-balance">
            {solution.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">{solution.description}</p>
          <div className="flex flex-wrap gap-3 pt-3">
            <Link
              to="/app"
              className="px-5 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90"
            >
              Test in Live Platform Demo
            </Link>
            <Link
              to="/request-demo"
              className="px-5 py-2.5 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            >
              Request Solution Briefing
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {solution.image && (
            <AtlasImage
              src={solution.image}
              alt={solution.title}
              className="w-full h-56 object-cover rounded-md border border-[var(--border-subtle)]"
            />
          )}
          <div className="grid grid-cols-3 gap-3 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {solution.metrics.map((m) => (
              <div key={m.label}>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--accent-primary)]">{m.value}</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[var(--border-subtle)]">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Core Capabilities</h2>
          <ul className="space-y-3">
            {solution.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                {cap}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Operational Workflow</h2>
          <ol className="space-y-3">
            {solution.workflowSteps.map((step, idx) => (
              <li key={step} className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] flex items-start gap-3">
                <span className="font-mono text-xs text-[var(--accent-primary)]">0{idx + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
