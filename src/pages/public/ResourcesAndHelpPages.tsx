import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { ARTICLES_DATA, HELP_GUIDES, LANDING_FAQS } from '../../data/publicContent';
import { AtlasImage, EmptyState } from '../../components/ui/Primitives';

const ARTICLE_CATEGORIES = ['All', 'Supply Chain Insights', 'Technology', 'Case Studies', 'Sustainability', 'Industry Reports'] as const;

export function ResourcesIndexPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof ARTICLE_CATEGORIES)[number]>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARTICLES_DATA.filter((a) => {
      const catOk = category === 'All' || a.category === category;
      const qOk = !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [search, category]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-mono text-[var(--accent-primary)]">BLOG & EDITORIAL RESOURCES</p>
        <h1 className="font-display text-4xl font-bold text-[var(--text-primary)]">
          Research, case studies, and platform engineering
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Original demonstration articles covering geospatial supply chain architecture, Scope 3 freight accounting, and warehouse digital twins.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {ARTICLE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search editorial resources"
            className="w-full pl-9 pr-3 py-2 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching articles"
          description="Try clearing your search query or switching categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategory('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art) => (
            <Link
              key={art.slug}
              to={`/resources/${art.slug}`}
              className="group rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
            >
              {art.image && (
                <div className="h-44 overflow-hidden border-b border-[var(--border-subtle)]">
                  <AtlasImage
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="text-[var(--accent-primary)] font-medium">{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readTime}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors mt-2">
                    {art.title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">{art.excerpt}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{art.author}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function ResourceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = ARTICLES_DATA.find((a) => a.slug === slug) ?? ARTICLES_DATA[0];

  return (
    <article className="max-w-[840px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <Link to="/resources" className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Resources
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--accent-primary)]">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span>{article.publishedAt}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readTime}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-tight text-balance">
          {article.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          By <span className="text-[var(--text-primary)] font-medium">{article.author}</span> — {article.role}
        </p>
      </header>

      {article.image && (
        <AtlasImage
          src={article.image}
          alt={article.title}
          className="w-full h-[340px] object-cover rounded-md border border-[var(--border-subtle)]"
        />
      )}

      <div className="space-y-5 text-base text-[var(--text-secondary)] leading-relaxed">
        {article.body.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="pt-8 border-t border-[var(--border-subtle)] flex items-center justify-between">
        <Link to="/resources" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          ← More Articles
        </Link>
        <Link
          to="/app"
          className="px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)]"
        >
          Explore in Live Demo
        </Link>
      </div>
    </article>
  );
}

export function HelpCenterPage() {
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HELP_GUIDES.filter(
      (g) => !q || g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-mono text-[var(--accent-primary)]">HELP CENTER & DOCUMENTATION</p>
        <h1 className="font-display text-4xl font-bold text-[var(--text-primary)]">
          Platform guides & operational troubleshooting
        </h1>
        <div className="relative pt-2">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-[22px]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tracking guides, Time Machine, CSV export, keyboard shortcuts..."
            aria-label="Search help center"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
      </div>

      {filteredGuides.length === 0 ? (
        <EmptyState
          title="No help guides matched"
          description="Try searching for tracking, warehouse, command palette, or CSV."
          actionLabel="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGuides.map((guide) => (
            <div key={guide.id} className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
              <p className="text-xs font-mono text-[var(--accent-primary)]">{guide.category}</p>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">{guide.title}</h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{guide.summary}</p>
              <ol className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] list-decimal list-inside">
                {guide.steps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}

      {/* FAQ + Support Contact Link */}
      <div className="pt-8 border-t border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Common Questions</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Need direct assistance with a workflow? Use our simulated support desk.
          </p>
          <Link
            to="/contact"
            className="inline-block px-4 py-2 text-xs font-semibold rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
          >
            Contact Support Desk
          </Link>
        </div>
        <div className="lg:col-span-8 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {LANDING_FAQS.map((item, idx) => (
            <div key={item.q} className="py-3.5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-[var(--text-primary)] cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <p className="text-xs text-[var(--text-secondary)] mt-2.5 leading-relaxed">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
