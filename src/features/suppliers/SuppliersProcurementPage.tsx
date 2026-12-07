import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, X } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useAtlasStore } from '../../store/useAtlasStore';
import type { Supplier } from '../../data/types';
import { formatCurrency, PageHeader, StatusLabel } from '../../components/ui/Primitives';

export function SuppliersProcurementPage() {
  const suppliers = useAtlasStore((s) => s.suppliers);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const purchaseOrders = useAtlasStore((s) => s.purchaseOrders);
  const createPurchaseOrder = useAtlasStore((s) => s.createPurchaseOrder);

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<Supplier['riskLevel'] | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string>(suppliers[0]?.id ?? 'SUP-001');
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [poForm, setPoForm] = useState({
    supplierId: suppliers[0]?.id ?? 'SUP-001',
    warehouseId: warehouses[0]?.id ?? 'WH-01',
    units: '650',
    amountUsd: '84000',
    expectedDate: '2026-12-22',
  });

  useEffect(() => {
    if (!poModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPoModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [poModalOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter(
      (s) =>
        (riskFilter === 'All' || s.riskLevel === riskFilter) &&
        (!q || s.name.toLowerCase().includes(q) || s.country.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
    );
  }, [suppliers, search, riskFilter]);

  const selected = useMemo(
    () => filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? suppliers[0],
    [filtered, selectedId, suppliers]
  );

  const totalSpend = useMemo(() => suppliers.reduce((s, x) => s + x.annualSpendUsd, 0), [suppliers]);

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === poForm.supplierId) ?? suppliers[0];
    const units = Math.max(1, Number(poForm.units) || 100);
    const amountUsd = Math.max(500, Number(poForm.amountUsd) || 15000);
    createPurchaseOrder({
      supplierId: sup.id,
      supplierName: sup.name,
      warehouseId: poForm.warehouseId,
      category: sup.category,
      units,
      amountUsd,
      status: 'Submitted',
      expectedDate: poForm.expectedDate,
    });
    setPoModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="NETWORK & PLANNING · PROCUREMENT"
        title="Suppliers & Procurement"
        description="Evaluate 40 global suppliers by reliability, lead time, sustainability rating, and issue simulated purchase orders."
        actions={
          <button
            type="button"
            onClick={() => setPoModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Purchase Order
          </button>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Annual Procurement Spend</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
            {formatCurrency(totalSpend, true)}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Active Suppliers</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--text-primary)] mt-1">{suppliers.length}</p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">High / Elevated Risk</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--status-warning)] mt-1">
            {suppliers.filter((s) => s.riskLevel === 'High' || s.riskLevel === 'Elevated').length}
          </p>
        </div>
        <div className="p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-xs text-[var(--text-muted)]">Open Purchase Orders</p>
          <p className="font-display text-2xl font-bold tabular-nums text-[var(--accent-primary)] mt-1">
            {purchaseOrders.length}
          </p>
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
            placeholder="Search supplier, country, category..."
            aria-label="Search supplier directory"
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
        {(['All', 'Low', 'Moderate', 'Elevated', 'High'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRiskFilter(r)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
              riskFilter === r
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] border-transparent'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {r === 'All' ? 'All Risks' : `${r} Risk`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Directory */}
        <div className="xl:col-span-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto max-h-[540px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 text-[var(--text-muted)] font-mono">
                <th className="py-2.5 px-3.5 font-medium">Supplier</th>
                <th className="py-2.5 px-3.5 font-medium">Country</th>
                <th className="py-2.5 px-3.5 font-medium text-right">Reliability</th>
                <th className="py-2.5 px-3.5 font-medium text-right">Lead Time</th>
                <th className="py-2.5 px-3.5 font-medium">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`cursor-pointer ${selected?.id === s.id ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-secondary)]/50'}`}
                >
                  <td className="py-2.5 px-3.5">
                    <p className="font-medium text-[var(--text-primary)]">{s.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{s.category}</p>
                  </td>
                  <td className="py-2.5 px-3.5 text-[var(--text-secondary)]">{s.country}</td>
                  <td className="py-2.5 px-3.5 font-mono tabular-nums text-right text-[var(--text-primary)]">
                    {s.reliabilityScore}/100
                  </td>
                  <td className="py-2.5 px-3.5 font-mono tabular-nums text-right text-[var(--text-secondary)]">
                    {s.avgLeadTimeDays}d
                  </td>
                  <td className="py-2.5 px-3.5"><StatusLabel status={s.riskLevel} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Supplier Scorecard Inspector */}
        {selected && (
          <div className="xl:col-span-5 p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <p className="font-mono text-xs text-[var(--accent-primary)]">{selected.code} · {selected.country}</p>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mt-0.5">{selected.name}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{selected.category}</p>
              </div>
              <StatusLabel status={selected.riskLevel} />
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-[var(--text-muted)]">On-Time Rate</p>
                <p className="font-mono text-base font-semibold tabular-nums text-[var(--accent-primary)] mt-0.5">
                  {selected.onTimeRatePct}%
                </p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Annual Spend</p>
                <p className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)] mt-0.5">
                  {formatCurrency(selected.annualSpendUsd, true)}
                </p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Contract Renewal</p>
                <p className="font-mono text-sm text-[var(--text-primary)] mt-1">{selected.contractRenewal}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[var(--text-primary)] mb-2">6-Month Delivery On-Time History (%)</p>
              <div className="h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={selected.deliveryHistory}>
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[50, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={28} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        fontSize: 11,
                        borderRadius: 6,
                      }}
                    />
                    <Bar dataKey="onTime" fill="#4D91FF" radius={[3, 3, 0, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Purchase Orders */}
            <div>
              <p className="text-xs font-medium text-[var(--text-primary)] mb-2">Recent Purchase Orders</p>
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded text-xs max-h-[150px] overflow-y-auto">
                {purchaseOrders.slice(0, 6).map((po) => (
                  <div key={po.id} className="px-3 py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[var(--accent-primary)]">{po.id}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate max-w-[180px]">{po.supplierName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono tabular-nums">{formatCurrency(po.amountUsd, true)}</p>
                      <StatusLabel status={po.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Purchase Order Modal */}
      {poModalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label="Create new purchase order"
          onClick={() => setPoModalOpen(false)}
        >
          <div className="w-full max-w-md rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Issue Purchase Order (Demo)</h2>
              <button type="button" onClick={() => setPoModalOpen(false)} aria-label="Close modal" className="p-1 text-[var(--text-muted)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePO} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="po-sup" className="block text-[var(--text-secondary)] mb-1">Supplier</label>
                <select
                  id="po-sup"
                  value={poForm.supplierId}
                  onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.country})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="po-wh" className="block text-[var(--text-secondary)] mb-1">Receiving Warehouse</label>
                <select
                  id="po-wh"
                  value={poForm.warehouseId}
                  onChange={(e) => setPoForm({ ...poForm, warehouseId: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.code} — {w.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="po-units" className="block text-[var(--text-secondary)] mb-1">Units</label>
                  <input
                    id="po-units"
                    type="number"
                    min={1}
                    value={poForm.units}
                    onChange={(e) => setPoForm({ ...poForm, units: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="po-amt" className="block text-[var(--text-secondary)] mb-1">Amount (USD)</label>
                  <input
                    id="po-amt"
                    type="number"
                    min={100}
                    value={poForm.amountUsd}
                    onChange={(e) => setPoForm({ ...poForm, amountUsd: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPoModalOpen(false)} className="px-4 py-2 rounded border border-[var(--border-strong)] cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer">
                  Submit PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
