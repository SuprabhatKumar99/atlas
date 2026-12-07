import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PRICING_TIERS } from '../../data/publicContent';

export function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-[var(--accent-primary)]">ILLUSTRATIVE PLATFORM PLANS</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
            Transparent enterprise licensing
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            All pricing figures below are illustrative demonstration estimates. Explore the full live workspace free with no credit card or account.
          </p>
        </div>

        {/* Billing cadence switch */}
        <div className="inline-flex items-center p-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] self-start">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              !annual ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              annual ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            Annual (Save 18%)
          </button>
        </div>
      </div>

      {/* Pricing Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {PRICING_TIERS.map((tier) => {
          const price = annual ? tier.annualUsd : tier.monthlyUsd;
          return (
            <div
              key={tier.name}
              className={`p-7 rounded-md border flex flex-col justify-between bg-[var(--bg-surface)] ${
                tier.featured ? 'border-[var(--accent-primary)]' : 'border-[var(--border-subtle)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[var(--text-muted)]">{tier.audience}</span>
                  {tier.featured && <span className="text-[var(--accent-primary)]">Recommended</span>}
                </div>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-2">{tier.name}</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1.5">{tier.description}</p>

                <div className="my-6 pb-6 border-b border-[var(--border-subtle)]">
                  {price !== null ? (
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-bold tabular-nums text-[var(--text-primary)]">
                        ${price.toLocaleString()}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">/ month {annual ? '(billed annually)' : ''}</span>
                    </div>
                  ) : (
                    <div>
                      <span className="font-display text-3xl font-bold text-[var(--text-primary)]">Custom</span>
                      <p className="text-xs text-[var(--text-muted)] mt-1">Tailored to global corridor volume</p>
                    </div>
                  )}
                </div>

                <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                      <span className="text-xs sm:text-sm text-[var(--text-secondary)]">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  to={tier.name === 'Essential' ? '/app' : tier.name === 'Professional' ? '/request-demo' : '/contact'}
                  className={`block w-full text-center py-2.5 px-4 text-xs font-semibold rounded transition-colors ${
                    tier.featured
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90'
                      : 'border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Concrete Comparison Matrix */}
      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Illustrative Capacity & SLA Comparison
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono">
                <th className="py-3.5 px-5 font-medium">Dimension</th>
                <th className="py-3.5 px-5 font-medium">Essential</th>
                <th className="py-3.5 px-5 font-medium">Professional</th>
                <th className="py-3.5 px-5 font-medium">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
              {[
                { label: 'Active Shipments', key: 'shipments' as const },
                { label: 'Warehouse Digital Twins', key: 'warehouses' as const },
                { label: 'Operator Seats', key: 'users' as const },
                { label: 'Historical Replay & Analytics', key: 'retention' as const },
                { label: 'Support Coverage', key: 'support' as const },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-3.5 px-5 font-medium text-[var(--text-primary)]">{row.label}</td>
                  {PRICING_TIERS.map((t) => (
                    <td key={t.name} className="py-3.5 px-5">
                      {t.limits[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
