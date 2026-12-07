import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { ATLAS_IMAGES } from '../../data/assets';
import { AtlasImage } from '../../components/ui/Primitives';
import { useAtlasStore } from '../../store/useAtlasStore';

export function AboutPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-mono text-[var(--accent-primary)]">ABOUT ATLAS · BRAND STORY (DEMONSTRATION)</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)] text-balance">
            Bringing aerospace-grade clarity to global trade movement
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            ATLAS was conceived as a conceptual enterprise logistics operating system built around a single principle: supply chains fail in the seams between carriers, ports, warehouses, and procurement desks.
          </p>
        </div>
        <div className="lg:col-span-6">
          <AtlasImage
            src={ATLAS_IMAGES.aboutControlCenter}
            alt="ATLAS minimalist operations headquarters overlooking maritime harbor"
            className="w-full h-[340px] object-cover rounded-md border border-[var(--border-subtle)]"
          />
        </div>
      </div>

      {/* Mission, Vision, Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            kicker: '01. Mission',
            title: 'Eliminate blind spots across every transport leg',
            body: 'Replace fragmented carrier spreadsheets with a single coordinate-first operating plane connecting vessels, aircraft, rail corridors, and automated warehouses.',
          },
          {
            kicker: '02. Innovation Philosophy',
            title: 'Geospatial Intelligence Minimalism',
            body: 'High-density operational interfaces should feel calm under pressure—combining exact tabular telemetry with clear visual hierarchy and zero decorative noise.',
          },
          {
            kicker: '03. Sustainability',
            title: 'Carbon accountability at the moment of dispatch',
            body: 'Surface Scope 3 freight emissions beside transit time and landed cost so logistics planners can systematically shift volume toward low-carbon intermodal rail and maritime lanes.',
          },
        ].map((v) => (
          <div key={v.kicker} className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <p className="text-xs font-mono text-[var(--accent-primary)]">{v.kicker}</p>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-2">{v.title}</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">{v.body}</p>
          </div>
        ))}
      </div>

      {/* Illustrative Milestone Timeline */}
      <div className="pt-8 border-t border-[var(--border-subtle)] space-y-6">
        <div>
          <p className="text-xs font-mono text-[var(--text-muted)]">ILLUSTRATIVE PRODUCT EVOLUTION</p>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mt-1">
            Conceptual platform roadmap milestones
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { year: 'Phase 01', title: 'Geospatial Core', desc: 'Unified multi-modal route mapping and deterministic shipment telemetry.' },
            { year: 'Phase 02', title: 'Warehouse Digital Twins', desc: 'Interactive SVG facility floor plans with pallet saturation heatmaps.' },
            { year: 'Phase 03', title: 'Supply Chain X-Ray', desc: 'Graph-linked visibility from Tier-1 suppliers through customer orders.' },
            { year: 'Phase 04', title: 'Carbon & Copilot Layer', desc: 'Route emission modeling and dataset-grounded operational intelligence.' },
          ].map((m) => (
            <div key={m.year} className="p-5 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <p className="font-mono text-xs text-[var(--accent-primary)]">{m.year}</p>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)] mt-1">{m.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const pushToast = useAtlasStore((s) => s.pushToast);
  const [category, setCategory] = useState<'Sales Inquiry' | 'Technical Support' | 'Partnership'>('Sales Inquiry');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and a message of at least 10 characters.');
      return;
    }
    setError(null);
    setSubmitted(true);
    pushToast({ title: 'Inquiry recorded (demo)', description: `${category} confirmation generated locally.`, tone: 'success' });
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs font-mono text-[var(--accent-primary)]">CONTACT ATLAS</p>
        <h1 className="font-display text-4xl font-bold text-[var(--text-primary)]">
          Speak with our logistics engineering team
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Whether you are evaluating multi-modal tracking, warehouse digital twins, or technical support, submit an inquiry below. Forms operate in simulated frontend mode.
        </p>
        <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
          <div>
            <p className="font-semibold text-[var(--text-primary)]">European Operations Desk (Demo)</p>
            <p className="font-mono mt-0.5">Maasvlakte Plaza 12, Rotterdam · ops-eu@atlas-demo.io</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--text-primary)]">Asia-Pacific Desk (Demo)</p>
            <p className="font-mono mt-0.5">Tuas Maritime Hub, Singapore · ops-apac@atlas-demo.io</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--text-primary)]">North America Desk (Demo)</p>
            <p className="font-mono mt-0.5">Harbor Corridor Way, Los Angeles · ops-na@atlas-demo.io</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 p-6 sm:p-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {submitted ? (
          <div className="py-10 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[var(--status-success)] mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Inquiry received (Demonstration)
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              Thank you, {name}. Your {category.toLowerCase()} submission was validated locally. No external email was sent.
            </p>
            <div className="pt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setCompany('');
                  setMessage('');
                }}
                className="px-4 py-2 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
              >
                Send Another Inquiry
              </button>
              <Link
                to="/app"
                className="px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]"
              >
                Explore Live Platform
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">Inquiry Category</p>
              <div className="grid grid-cols-3 gap-2">
                {(['Sales Inquiry', 'Technical Support', 'Partnership'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-2 px-3 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      category === cat
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                        : 'bg-[var(--bg-main)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Business Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-company" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Company / Organization
              </label>
              <input
                id="contact-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                How can we help? *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[var(--status-critical)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
            >
              Submit {category}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const SOLUTION_OPTIONS = [
  'Global Shipment Tracking',
  'Warehouse Digital Twin',
  'Fleet Telemetry',
  'Route & Carbon Optimization',
  'Supply Chain Network Topology',
  'Risk & Disruption Monitoring',
];

export function RequestDemoPage() {
  const pushToast = useAtlasStore((s) => s.pushToast);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    industry: 'Manufacturing',
    companySize: '500 – 2,500 employees',
    solutions: ['Global Shipment Tracking', 'Warehouse Digital Twin'] as string[],
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const toggleSolution = (sol: string) => {
    setForm((f) => ({
      ...f,
      solutions: f.solutions.includes(sol) ? f.solutions.filter((x) => x !== sol) : [...f.solutions, sol],
    }));
  };

  const nextStep = () => {
    if (step === 1) {
      if (!form.name.trim() || !form.company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        setError('Please complete your name, company, and a valid business email.');
        return;
      }
    }
    if (step === 2 && form.solutions.length === 0) {
      setError('Select at least one required solution area.');
      return;
    }
    setError(null);
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDone(true);
    pushToast({ title: 'Demo request confirmed', description: 'Simulated scheduling summary generated.', tone: 'success' });
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-mono text-[var(--accent-primary)]">REQUEST A GUIDED DEMO</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          Tailor ATLAS to your supply chain
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Complete the three-step brief below, or{' '}
          <Link to="/app" className="text-[var(--accent-primary)] hover:underline">
            enter the live self-guided demo immediately
          </Link>
          .
        </p>
      </div>

      {/* Progress Steps */}
      {!done && (
        <div className="grid grid-cols-3 gap-2 text-xs font-mono">
          {['01. Contact Profile', '02. Operational Scope', '03. Requirements'].map((label, i) => (
            <div
              key={label}
              className={`pb-2 border-b-2 ${
                step >= i + 1
                  ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {label}
            </div>
          ))}
        </div>
      )}

      <div className="p-6 sm:p-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {done ? (
          <div className="py-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[var(--status-success)] mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Demo Brief Confirmed (Simulated)
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              Prepared for <strong className="text-[var(--text-primary)]">{form.name}</strong> at{' '}
              <strong className="text-[var(--text-primary)]">{form.company}</strong> ({form.industry}) covering{' '}
              {form.solutions.join(', ')}.
            </p>
            <div className="pt-2">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]"
              >
                Launch Interactive Command Center Now
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="demo-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Full Name *
                  </label>
                  <input
                    id="demo-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="demo-company" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Company *
                  </label>
                  <input
                    id="demo-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="demo-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Business Email *
                  </label>
                  <input
                    id="demo-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-industry" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Industry
                    </label>
                    <select
                      id="demo-industry"
                      value={form.industry}
                      onChange={(e) => setForm({ ...form, industry: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                    >
                      {['Manufacturing', 'E-Commerce', 'Retail', 'Automotive', 'Pharmaceuticals', 'Agriculture', 'Food & Beverages', 'Electronics'].map((i) => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="demo-size" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Company Size
                    </label>
                    <select
                      id="demo-size"
                      value={form.companySize}
                      onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                    >
                      {['Under 500 employees', '500 – 2,500 employees', '2,500 – 10,000 employees', '10,000+ global enterprise'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">Required Solutions *</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SOLUTION_OPTIONS.map((sol) => {
                      const checked = form.solutions.includes(sol);
                      return (
                        <button
                          key={sol}
                          type="button"
                          onClick={() => toggleSolution(sol)}
                          className={`text-left px-3.5 py-2.5 text-xs rounded border transition-colors cursor-pointer ${
                            checked
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--text-primary)] font-medium'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {sol}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="demo-notes" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Additional Operational Requirements (Optional)
                  </label>
                  <textarea
                    id="demo-notes"
                    rows={4}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Share target trade lanes, ERP systems, or warehouse counts..."
                    className="w-full px-3.5 py-2 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  />
                </div>
                <div className="p-4 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs space-y-1 text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--text-primary)]">Summary Review</p>
                  <p>{form.name} · {form.company} ({form.email})</p>
                  <p>{form.industry} · {form.companySize}</p>
                  <p>Selected: {form.solutions.join(', ')}</p>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-[var(--status-critical)]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep((s) => s - 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <span />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
                >
                  Confirm Demo Request
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
