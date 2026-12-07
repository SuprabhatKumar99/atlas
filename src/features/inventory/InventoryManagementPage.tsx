import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useAtlasStore } from '../../store/useAtlasStore';
import type { InventoryItem } from '../../data/types';
import { EmptyState, formatCurrency, PageHeader, StatusLabel } from '../../components/ui/Primitives';

export function InventoryManagementPage() {
  const inventory = useAtlasStore((s) => s.inventory);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const adjustInventoryStock = useAtlasStore((s) => s.adjustInventoryStock);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InventoryItem['status'] | 'All'>('All');
  const [whFilter, setWhFilter] = useState<string>('All');
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [delta, setDelta] = useState('50');
  const [reason, setReason] = useState('Cycle count reconciliation');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      const stOk = statusFilter === 'All' || item.status === statusFilter;
      const whOk = whFilter === 'All' || item.warehouseId === whFilter;
      const qOk =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.batchNumber.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return stOk && whOk && qOk;
    });
  }, [inventory, search, statusFilter, whFilter]);

  const totalValuation = useMemo(() => inventory.reduce((s, i) => s + i.totalValueUsd, 0), [inventory]);
  const lowStockCount = useMemo(() => inventory.filter((i) => i.status === 'Low Stock' || i.status === 'Critical Low').length, [inventory]);
  const overstockCount = useMemo(() => inventory.filter((i) => i.status === 'Overstock').length, [inventory]);
  const avgTurnover = useMemo(
    () => (inventory.reduce((s, i) => s + i.turnoverRate, 0) / Math.max(1, inventory.length)).toFixed(1),
    [inventory]
  );

  const agingBuckets = useMemo(() => {
    const buckets = [
      { range: '0–30d', count: 0 },
      { range: '31–60d', count: 0 },
      { range: '61–90d', count: 0 },
      { range: '91–120d', count: 0 },
      { range: '120d+', count: 0 },
    ];
    inventory.forEach((i) => {
      if (i.agingDays <= 30) buckets[0].count++;
      else if (i.agingDays <= 60) buckets[1].count++;
      else if (i.agingDays <= 90) buckets[2].count++;
      else if (i.agingDays <= 120) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [inventory]);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem) return;
    const num = Number(delta);
    if (Number.isNaN(num) || num === 0) return;
    adjustInventoryStock(adjustItem.id, num, `${adjustItem.sku}: ${reason}`);
    setAdjustItem(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="EXECUTION · MULTI-ECHELON STOCK"
        title="Inventory Management"
        description="Track 500 SKUs across 12 global hubs with live valuation, reorder thresholds, batch traceability, and stock adjustment."
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Total Inventory Valuation</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {formatCurrency(totalValuation, true)}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Low & Critical Stock SKUs</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-critical)] mt-1">
            {lowStockCount}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Overstock Alerts</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-warning)] mt-1">
            {overstockCount}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Average Inventory Turnover</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)] mt-1">
            {avgTurnover}x / yr
          </p>
        </div>
      </div>

      {/* Aging Distribution + Reorder Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-3">
            Inventory Aging Histogram (500 SKUs)
          </h2>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingBuckets}>
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={34} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    fontSize: 12,
                    borderRadius: 6,
                  }}
                />
                <Bar dataKey="count" fill="#35E5C3" radius={[3, 3, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-3">
            Priority Reorder Recommendations
          </h2>
          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {inventory
              .filter((i) => i.status === 'Critical Low')
              .slice(0, 4)
              .map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[var(--accent-primary)]">
                      {item.sku} · {item.warehouseCode}/{item.zoneCode}
                    </p>
                    <p className="text-[var(--text-primary)] truncate">{item.name}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono tabular-nums text-[var(--status-critical)]">
                      {item.quantity} / {item.reorderPoint} min
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAdjustItem(item);
                        setDelta(String(item.reorderPoint * 2));
                        setReason('Automated reorder replenishment');
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      Restock
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, product, batch..."
            aria-label="Search inventory SKUs"
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        {(['All', 'In Stock', 'Low Stock', 'Critical Low', 'Overstock'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
              statusFilter === st
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {st}
          </button>
        ))}
        <select
          aria-label="Filter inventory by warehouse"
          value={whFilter}
          onChange={(e) => setWhFilter(e.target.value)}
          className="ml-auto px-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          <option value="All">All 12 Warehouses</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>{w.code} — {w.city}</option>
          ))}
        </select>
      </div>

      {/* Inventory Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No inventory SKUs found"
          description="Try clearing your search or status filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('All');
            setWhFilter('All');
          }}
        />
      ) : (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 text-[var(--text-muted)] font-mono">
                <th className="py-2.5 px-3.5 font-medium">SKU</th>
                <th className="py-2.5 px-3.5 font-medium">Product</th>
                <th className="py-2.5 px-3.5 font-medium">Category</th>
                <th className="py-2.5 px-3.5 font-medium">Hub / Zone</th>
                <th className="py-2.5 px-3.5 font-medium">Batch</th>
                <th className="py-2.5 px-3.5 font-medium text-right">On Hand</th>
                <th className="py-2.5 px-3.5 font-medium text-right">Valuation</th>
                <th className="py-2.5 px-3.5 font-medium">Status</th>
                <th className="py-2.5 px-3.5 font-medium text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.slice(0, 30).map((item) => (
                <tr key={item.id} className="hover:bg-[var(--bg-secondary)]/40">
                  <td className="py-2.5 px-3.5 font-mono text-[var(--accent-primary)]">{item.sku}</td>
                  <td className="py-2.5 px-3.5 font-medium text-[var(--text-primary)]">{item.name}</td>
                  <td className="py-2.5 px-3.5 text-[var(--text-secondary)]">{item.category}</td>
                  <td className="py-2.5 px-3.5 font-mono text-[var(--text-secondary)]">
                    {item.warehouseCode} / {item.zoneCode}
                  </td>
                  <td className="py-2.5 px-3.5 font-mono text-[var(--text-muted)]">{item.batchNumber}</td>
                  <td className="py-2.5 px-3.5 font-mono tabular-nums text-right text-[var(--text-primary)]">
                    {item.quantity.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3.5 font-mono tabular-nums text-right text-[var(--text-secondary)]">
                    {formatCurrency(item.totalValueUsd, true)}
                  </td>
                  <td className="py-2.5 px-3.5"><StatusLabel status={item.status} /></td>
                  <td className="py-2.5 px-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setAdjustItem(item);
                        setDelta('50');
                        setReason('Manual stock adjustment');
                      }}
                      aria-label={`Adjust stock for ${item.sku}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustItem && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label={`Adjust stock for ${adjustItem.sku}`}
          onClick={() => setAdjustItem(null)}
        >
          <div
            className="w-full max-w-md rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <p className="font-mono text-xs text-[var(--accent-primary)]">{adjustItem.sku}</p>
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">{adjustItem.name}</h2>
              </div>
              <button type="button" onClick={() => setAdjustItem(null)} aria-label="Close modal" className="p-1 text-[var(--text-muted)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <p className="text-[var(--text-secondary)]">
                Current quantity: <strong className="font-mono text-[var(--text-primary)]">{adjustItem.quantity}</strong> units (Reorder threshold: {adjustItem.reorderPoint})
              </p>
              <div>
                <label htmlFor="inv-delta" className="block text-[var(--text-secondary)] mb-1">
                  Quantity Delta (use negative to deduct)
                </label>
                <input
                  id="inv-delta"
                  type="number"
                  value={delta}
                  onChange={(e) => setDelta(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="inv-reason" className="block text-[var(--text-secondary)] mb-1">Adjustment Note</label>
                <input
                  id="inv-reason"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAdjustItem(null)} className="px-4 py-2 rounded border border-[var(--border-strong)] cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer">
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
