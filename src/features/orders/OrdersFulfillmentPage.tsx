import React, { useMemo, useState } from 'react';
import { Columns2, Table as TableIcon, ChevronRight, X } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import type { Order, OrderStage } from '../../data/types';
import { ORDER_STAGES } from '../../utils/logisticsLogic';
import { formatCurrency, PageHeader, StatusLabel } from '../../components/ui/Primitives';

export function OrdersFulfillmentPage() {
  const orders = useAtlasStore((s) => s.orders);
  const moveOrderStage = useAtlasStore((s) => s.moveOrderStage);
  const openShipmentDrawer = useAtlasStore((s) => s.openShipmentDrawer);

  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [priorityFilter, setPriorityFilter] = useState<Order['priority'] | 'All'>('All');
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [pendingMove, setPendingMove] = useState<{ order: Order; targetStage: OrderStage } | null>(null);

  const filtered = useMemo(
    () => orders.filter((o) => priorityFilter === 'All' || o.priority === priorityFilter),
    [orders, priorityFilter]
  );

  const handleDropOnStage = (e: React.DragEvent, targetStage: OrderStage) => {
    e.preventDefault();
    const id = draggedOrderId || e.dataTransfer.getData('text/plain');
    setDraggedOrderId(null);
    if (!id) return;
    const order = orders.find((o) => o.id === id);
    if (!order || order.stage === targetStage) return;
    if (targetStage === 'Dispatched' || targetStage === 'Delivered') {
      setPendingMove({ order, targetStage });
    } else {
      moveOrderStage(order.id, targetStage);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="EXECUTION · FULFILLMENT PIPELINE"
        title="Orders & Fulfillment"
        description="Orchestrate 150 enterprise customer orders across picking, packing, dispatch scheduling, and final delivery."
        actions={
          <div className="flex items-center gap-2">
            <select
              aria-label="Filter orders by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as Order['priority'] | 'All')}
              className="px-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="Express">Express</option>
              <option value="Standard">Standard</option>
            </select>
            <div className="inline-flex p-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <button
                type="button"
                onClick={() => setView('kanban')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer ${
                  view === 'kanban' ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Kanban
              </button>
              <button
                type="button"
                onClick={() => setView('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded cursor-pointer ${
                  view === 'table' ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                Table
              </button>
            </div>
          </div>
        }
      />

      {view === 'kanban' ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-6 gap-3 min-w-[1140px]">
            {ORDER_STAGES.map((stage, stageIdx) => {
              const stageOrders = filtered.filter((o) => o.stage === stage);
              const nextStage = ORDER_STAGES[stageIdx + 1];
              return (
                <div
                  key={stage}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropOnStage(e, stage)}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 flex flex-col min-h-[540px]"
                >
                  <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-[var(--text-primary)] truncate">{stage}</h2>
                    <span className="font-mono text-xs tabular-nums text-[var(--accent-primary)]">
                      {stageOrders.length}
                    </span>
                  </div>

                  <div className="p-2.5 space-y-2.5 flex-1 overflow-y-auto max-h-[580px]">
                    {stageOrders.slice(0, 12).map((order) => (
                      <div
                        key={order.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedOrderId(order.id);
                          e.dataTransfer.setData('text/plain', order.id);
                        }}
                        onClick={() => setSelectedOrder(order)}
                        className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] cursor-grab active:cursor-grabbing space-y-2 transition-colors"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-[var(--accent-primary)] font-semibold">{order.orderNumber}</span>
                          <span
                            className={
                              order.priority === 'Critical'
                                ? 'text-[var(--status-critical)]'
                                : order.priority === 'Express'
                                ? 'text-[var(--status-warning)]'
                                : 'text-[var(--text-muted)]'
                            }
                          >
                            {order.priority}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[var(--text-primary)] leading-snug">
                          {order.customerName}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {order.destinationCity} · {order.itemCount} items
                        </p>
                        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px]">
                          <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                            {formatCurrency(order.totalValueUsd, true)}
                          </span>
                          {nextStage && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (nextStage === 'Dispatched' || nextStage === 'Delivered') {
                                  setPendingMove({ order, targetStage: nextStage });
                                } else {
                                  moveOrderStage(order.id, nextStage);
                                }
                              }}
                              aria-label={`Advance ${order.orderNumber} to ${nextStage}`}
                              className="inline-flex items-center gap-0.5 text-[var(--accent-primary)] hover:underline cursor-pointer"
                            >
                              Advance
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 text-[var(--text-muted)] font-mono">
                <th className="py-2.5 px-3.5 font-medium">Order</th>
                <th className="py-2.5 px-3.5 font-medium">Customer</th>
                <th className="py-2.5 px-3.5 font-medium">Destination</th>
                <th className="py-2.5 px-3.5 font-medium">Priority</th>
                <th className="py-2.5 px-3.5 font-medium">Stage</th>
                <th className="py-2.5 px-3.5 font-medium text-right">Value</th>
                <th className="py-2.5 px-3.5 font-medium">Linked Shipment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.slice(0, 35).map((o) => (
                <tr key={o.id} onClick={() => setSelectedOrder(o)} className="hover:bg-[var(--bg-secondary)]/50 cursor-pointer">
                  <td className="py-2.5 px-3.5 font-mono font-semibold text-[var(--accent-primary)]">{o.orderNumber}</td>
                  <td className="py-2.5 px-3.5 text-[var(--text-primary)]">{o.customerName}</td>
                  <td className="py-2.5 px-3.5 text-[var(--text-secondary)]">{o.destinationCity}</td>
                  <td className="py-2.5 px-3.5"><StatusLabel status={o.priority === 'Critical' ? 'Critical' : o.priority === 'Express' ? 'Medium' : 'Optimal'} /></td>
                  <td className="py-2.5 px-3.5 text-[var(--text-primary)]">{o.stage}</td>
                  <td className="py-2.5 px-3.5 font-mono tabular-nums text-right">{formatCurrency(o.totalValueUsd)}</td>
                  <td className="py-2.5 px-3.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openShipmentDrawer(o.shipmentId);
                      }}
                      className="font-mono text-[var(--accent-secondary)] hover:underline cursor-pointer"
                    >
                      {o.shipmentId}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Dialog for Dispatch / Delivery */}
      {pendingMove && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm fulfillment stage release"
          onClick={() => setPendingMove(null)}
        >
          <div className="w-full max-w-md rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Confirm Stage Transition
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Move <strong className="font-mono text-[var(--text-primary)]">{pendingMove.order.orderNumber}</strong> ({pendingMove.order.customerName}) from{' '}
              <strong>{pendingMove.order.stage}</strong> to <strong className="text-[var(--accent-primary)]">{pendingMove.targetStage}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingMove(null)}
                className="px-4 py-2 text-xs rounded border border-[var(--border-strong)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  moveOrderStage(pendingMove.order.id, pendingMove.targetStage);
                  setPendingMove(null);
                }}
                className="px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
              >
                Confirm Transition
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.orderNumber} details`}
          onClick={() => setSelectedOrder(null)}
        >
          <div className="w-full max-w-lg rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <p className="font-mono text-xs text-[var(--accent-primary)]">{selectedOrder.orderNumber} · {selectedOrder.priority}</p>
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] mt-0.5">{selectedOrder.customerName}</h2>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} aria-label="Close order details" className="p-1 text-[var(--text-muted)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div><p className="text-[var(--text-muted)]">Industry</p><p className="font-medium mt-0.5">{selectedOrder.customerIndustry}</p></div>
              <div><p className="text-[var(--text-muted)]">Destination</p><p className="font-medium mt-0.5">{selectedOrder.destinationCity}</p></div>
              <div><p className="text-[var(--text-muted)]">Current Stage</p><p className="font-medium text-[var(--accent-primary)] mt-0.5">{selectedOrder.stage}</p></div>
              <div><p className="text-[var(--text-muted)]">Order Valuation</p><p className="font-mono tabular-nums mt-0.5">{formatCurrency(selectedOrder.totalValueUsd)}</p></div>
              <div><p className="text-[var(--text-muted)]">Scheduled Dispatch</p><p className="font-mono mt-0.5">{selectedOrder.dispatchDate}</p></div>
              <div><p className="text-[var(--text-muted)]">Coordinator</p><p className="mt-0.5">{selectedOrder.assignee}</p></div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  const id = selectedOrder.shipmentId;
                  setSelectedOrder(null);
                  openShipmentDrawer(id);
                }}
                className="text-xs font-mono text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Inspect Linked Shipment ({selectedOrder.shipmentId}) →
              </button>
              <button type="button" onClick={() => setSelectedOrder(null)} className="px-4 py-1.5 text-xs rounded border border-[var(--border-strong)] cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
