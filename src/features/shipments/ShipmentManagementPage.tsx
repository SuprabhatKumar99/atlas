import React, { useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  type SortingState,
  type ColumnVisibilityState,
} from '@tanstack/react-table';
import {
  useLegacyTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  legacyCreateColumnHelper,
  type LegacyColumnDef,
} from '@tanstack/react-table/legacy';
import {
  Search,
  Plus,
  Download,
  ArrowUpDown,
  Columns3,
  Trash2,
  X,
  Edit3,
} from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { GLOBAL_HUBS } from '../../data/seed';
import type { Shipment, ShipmentStatus, TransportMode } from '../../data/types';
import { EmptyState, formatCurrency, PageHeader, StatusLabel } from '../../components/ui/Primitives';
import { haversineDistanceKm, serializeToCsv, triggerCsvDownload } from '../../utils/logisticsLogic';

const ALL_STATUSES: (ShipmentStatus | 'All')[] = [
  'All',
  'Pending',
  'Scheduled',
  'In Transit',
  'At Customs',
  'Out for Delivery',
  'Delivered',
  'Delayed',
  'Exception',
];

const ALL_MODES: (TransportMode | 'All')[] = ['All', 'Ocean', 'Air', 'Road', 'Rail'];

const columnHelper = legacyCreateColumnHelper<Shipment>();

export function ShipmentManagementPage() {
  const shipments = useAtlasStore((s) => s.shipments);
  const addShipment = useAtlasStore((s) => s.addShipment);
  const updateShipment = useAtlasStore((s) => s.updateShipment);
  const deleteShipments = useAtlasStore((s) => s.deleteShipments);
  const bulkUpdateShipmentStatus = useAtlasStore((s) => s.bulkUpdateShipmentStatus);
  const openShipmentDrawer = useAtlasStore((s) => s.openShipmentDrawer);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'All'>('All');
  const [modeFilter, setModeFilter] = useState<TransportMode | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
  const [showColMenu, setShowColMenu] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);
  const [formState, setFormState] = useState({
    originCode: 'RTM',
    destinationCode: 'LAX',
    mode: 'Ocean' as TransportMode,
    status: 'Scheduled' as ShipmentStatus,
    carrier: 'Maersk Intermodal',
    cargoType: 'Semiconductor Wafers',
    weightKg: '6400',
    valueUsd: '285000',
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shipments.filter((s) => {
      const statusOk = statusFilter === 'All' || s.status === statusFilter;
      const modeOk = modeFilter === 'All' || s.mode === modeFilter;
      const dateOk = !dateFrom || s.eta.slice(0, 10) >= dateFrom;
      const qOk =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.carrier.toLowerCase().includes(q) ||
        s.cargoType.toLowerCase().includes(q) ||
        s.origin.name.toLowerCase().includes(q) ||
        s.destination.name.toLowerCase().includes(q);
      return statusOk && modeOk && dateOk && qOk;
    });
  }, [shipments, search, statusFilter, modeFilter, dateFrom]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openCreateModal = () => {
    setEditingShipment(null);
    setFormError(null);
    setFormState({
      originCode: 'RTM',
      destinationCode: 'LAX',
      mode: 'Ocean',
      status: 'Scheduled',
      carrier: 'Maersk Intermodal',
      cargoType: 'Semiconductor Wafers',
      weightKg: '6400',
      valueUsd: '285000',
    });
    setModalOpen(true);
  };

  const openEditModal = (sh: Shipment) => {
    setEditingShipment(sh);
    setFormError(null);
    setFormState({
      originCode: sh.origin.code,
      destinationCode: sh.destination.code,
      mode: sh.mode,
      status: sh.status,
      carrier: sh.carrier,
      cargoType: sh.cargoType,
      weightKg: String(sh.weightKg),
      valueUsd: String(sh.valueUsd),
    });
    setModalOpen(true);
  };

  const handleSaveShipment = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = Number(formState.weightKg);
    const val = Number(formState.valueUsd);
    if (formState.originCode === formState.destinationCode) {
      setFormError('Origin and destination hubs must be different.');
      return;
    }
    if (!formState.carrier.trim() || !formState.cargoType.trim() || Number.isNaN(weight) || weight <= 0 || Number.isNaN(val) || val <= 0) {
      setFormError('Enter valid carrier, cargo description, weight (> 0), and cargo value (> 0).');
      return;
    }

    const origin = GLOBAL_HUBS.find((h) => h.code === formState.originCode) ?? GLOBAL_HUBS[0];
    const dest = GLOBAL_HUBS.find((h) => h.code === formState.destinationCode) ?? GLOBAL_HUBS[2];

    if (editingShipment) {
      updateShipment(editingShipment.id, {
        origin,
        destination: dest,
        mode: formState.mode,
        status: formState.status,
        carrier: formState.carrier.trim(),
        cargoType: formState.cargoType.trim(),
        weightKg: weight,
        valueUsd: val,
      });
    } else {
      const nextNum = shipments.length + 1;
      const newId = `ATL-2026-${String(nextNum).padStart(4, '0')}`;
      const dist = Math.max(500, haversineDistanceKm(origin, dest));
      const newShipment: Shipment = {
        id: newId,
        trackingCode: newId,
        origin,
        destination: dest,
        currentCoords: { lat: origin.lat, lng: origin.lng },
        currentLocation: origin.name,
        mode: formState.mode,
        status: formState.status,
        carrier: formState.carrier.trim(),
        cargoType: formState.cargoType.trim(),
        weightKg: weight,
        valueUsd: val,
        progress: formState.status === 'Delivered' ? 100 : formState.status === 'In Transit' ? 35 : 5,
        distanceKm: dist,
        distanceRemainingKm: formState.status === 'Delivered' ? 0 : dist,
        eta: new Date(Date.now() + 72 * 3600000).toISOString(),
        departedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        condition: 'Nominal',
        temperatureC: 18.5,
        co2Kg: Math.round((weight / 1000) * dist * 0.045),
        costUsd: Math.round((weight / 1000) * 320 + 950),
        vehicleId: 'VEH-001',
        warehouseId: 'WH-01',
        supplierId: 'SUP-001',
        routeId: 'RT-01',
        orderId: 'ORD-2026-0001',
        waypoints: [
          [origin.lat, origin.lng],
          [(origin.lat + dest.lat) / 2 + 3, (origin.lng + dest.lng) / 2],
          [dest.lat, dest.lng],
        ],
        documents: [
          { name: `BOL-${newId}.pdf`, type: 'Bill of Lading', status: 'Verified' },
          { name: `CI-${newId}.pdf`, type: 'Commercial Invoice', status: 'Verified' },
        ],
        timeline: [
          {
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
            location: origin.name,
            status: 'Shipment Created',
            detail: `Created via ATLAS Shipment Management (${formState.mode}).`,
            completed: true,
          },
        ],
      };
      addShipment(newShipment);
    }
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const headers = ['Shipment ID', 'Origin', 'Destination', 'Mode', 'Status', 'Carrier', 'Cargo', 'Progress %', 'Value USD', 'CO2 kg', 'ETA'];
    const rows = filteredData.map((s) => [
      s.id,
      `${s.origin.code} ${s.origin.name}`,
      `${s.destination.code} ${s.destination.name}`,
      s.mode,
      s.status,
      s.carrier,
      s.cargoType,
      s.progress,
      s.valueUsd,
      s.co2Kg,
      s.eta.slice(0, 16),
    ]);
    triggerCsvDownload('atlas-shipments-export.csv', serializeToCsv(headers, rows));
  };

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'select',
        header: () => (
          <input
            type="checkbox"
            aria-label="Select visible shipments"
            checked={filteredData.length > 0 && selectedIds.size > 0 && selectedIds.size === Math.min(filteredData.length, selectedIds.size)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedIds(new Set(filteredData.slice(0, 15).map((s) => s.id)));
              } else {
                setSelectedIds(new Set());
              }
            }}
            className="accent-[var(--accent-primary)]"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select shipment ${row.original.id}`}
            checked={selectedIds.has(row.original.id)}
            onChange={(e) => {
              e.stopPropagation();
              toggleSelect(row.original.id);
            }}
            onClick={(e) => e.stopPropagation()}
            className="accent-[var(--accent-primary)]"
          />
        ),
      }),
      columnHelper.accessor('id', {
        header: 'Shipment ID',
        cell: (info) => <span className="font-mono font-semibold text-[var(--accent-primary)]">{info.getValue()}</span>,
      }),
      columnHelper.accessor((row) => `${row.origin.code} → ${row.destination.code}`, {
        id: 'corridor',
        header: 'Corridor',
        cell: ({ row }) => (
          <div>
            <span className="font-mono text-[var(--text-primary)]">
              {row.original.origin.code} → {row.original.destination.code}
            </span>
            <p className="text-[11px] text-[var(--text-muted)] truncate max-w-[125px]">
              {row.original.destination.name}
            </p>
          </div>
        ),
      }),
      columnHelper.accessor('mode', { header: 'Mode' }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => <StatusLabel status={info.getValue()} />,
      }),
      columnHelper.accessor('carrier', {
        header: 'Carrier',
        cell: (info) => <span className="truncate block max-w-[130px]">{info.getValue()}</span>,
      }),
      columnHelper.accessor('cargoType', {
        header: 'Cargo',
        cell: (info) => <span className="truncate block max-w-[140px]">{info.getValue()}</span>,
      }),
      columnHelper.accessor('progress', {
        header: 'Progress',
        cell: (info) => <span className="font-mono tabular-nums">{info.getValue()}%</span>,
      }),
      columnHelper.accessor('valueUsd', {
        header: 'Value',
        cell: (info) => <span className="font-mono tabular-nums">{formatCurrency(info.getValue(), true)}</span>,
      }),
      columnHelper.accessor('eta', {
        header: 'ETA (UTC)',
        cell: (info) => <span className="font-mono tabular-nums text-[var(--text-secondary)]">{info.getValue().slice(5, 16).replace('T', ' ')}</span>,
      }),
      columnHelper.display({
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(row.original);
            }}
            aria-label={`Edit ${row.original.id}`}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        ),
      }),
    ],
    [filteredData, selectedIds]
  );

  const table = useLegacyTable({
    data: filteredData,
    columns: columns as LegacyColumnDef<Shipment, unknown>[],
    state: { sorting, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 14 } },
  });

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="EXECUTION · SHIPMENT LEDGER"
        title="Shipment Management"
        description="Search, sort, create, bulk-update, and export all 250 interconnected multi-modal consignments."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Shipment
            </button>
          </>
        }
      />

      {/* Filter & Bulk Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter ID, carrier, cargo, port..."
              aria-label="Search shipments table"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ShipmentStatus | 'All')}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>{st === 'All' ? 'All Statuses' : st}</option>
            ))}
          </select>

          <select
            aria-label="Filter by mode"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as TransportMode | 'All')}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {ALL_MODES.map((m) => (
              <option key={m} value={m}>{m === 'All' ? 'All Modes' : m}</option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Filter by ETA start date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>

        <div className="flex items-center gap-2 relative">
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 pr-2 border-r border-[var(--border-subtle)]">
              <span className="text-xs font-mono text-[var(--accent-primary)]">{selectedIds.size} selected</span>
              <button
                type="button"
                onClick={() => {
                  bulkUpdateShipmentStatus(Array.from(selectedIds), 'Delivered');
                  setSelectedIds(new Set());
                }}
                className="px-2.5 py-1 text-xs rounded border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                Mark Delivered
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteShipments(Array.from(selectedIds));
                  setSelectedIds(new Set());
                }}
                aria-label="Delete selected shipments"
                className="p-1.5 rounded border border-[var(--status-critical)]/40 text-[var(--status-critical)] hover:bg-[var(--status-critical)]/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowColMenu((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Columns3 className="w-3.5 h-3.5" />
            Columns
          </button>

          {showColMenu && (
            <div className="absolute right-0 top-9 z-30 w-44 p-2 rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-lg space-y-1 text-xs">
              {table.getAllLeafColumns().filter((c) => c.id !== 'select' && c.id !== 'actions').map((col) => (
                <label key={col.id} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-[var(--bg-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={col.getIsVisible()}
                    onChange={col.getToggleVisibilityHandler()}
                    className="accent-[var(--accent-primary)]"
                  />
                  <span className="capitalize">{col.id}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Data Table */}
      {filteredData.length === 0 ? (
        <EmptyState
          title="No shipments match these filters"
          description="Adjust your search query, status filter, or ETA range."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('All');
            setModeFilter('All');
            setDateFrom('');
          }}
        />
      ) : (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 text-[var(--text-muted)] font-mono">
                    {hg.headers.map((header) => (
                      <th key={header.id} className="py-2.5 px-2.5 font-medium whitespace-nowrap">
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openShipmentDrawer(row.original.id)}
                    className="hover:bg-[var(--bg-secondary)]/50 cursor-pointer transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-2.5 px-2.5 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="font-mono tabular-nums">
              Showing page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ({filteredData.length} shipments)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="px-3 py-1.5 rounded border border-[var(--border-strong)] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="px-3 py-1.5 rounded border border-[var(--border-strong)] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Shipment Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label={editingShipment ? `Edit ${editingShipment.id}` : 'Create new shipment'}
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                {editingShipment ? `Edit ${editingShipment.id}` : 'Create New Shipment'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveShipment} className="space-y-3.5 text-xs" noValidate>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sh-origin" className="block text-[var(--text-secondary)] mb-1">Origin Hub</label>
                  <select
                    id="sh-origin"
                    value={formState.originCode}
                    onChange={(e) => setFormState({ ...formState, originCode: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  >
                    {GLOBAL_HUBS.map((h) => (
                      <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sh-dest" className="block text-[var(--text-secondary)] mb-1">Destination Hub</label>
                  <select
                    id="sh-dest"
                    value={formState.destinationCode}
                    onChange={(e) => setFormState({ ...formState, destinationCode: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  >
                    {GLOBAL_HUBS.map((h) => (
                      <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sh-mode" className="block text-[var(--text-secondary)] mb-1">Mode</label>
                  <select
                    id="sh-mode"
                    value={formState.mode}
                    onChange={(e) => setFormState({ ...formState, mode: e.target.value as TransportMode })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  >
                    {(['Ocean', 'Air', 'Road', 'Rail'] as const).map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sh-status" className="block text-[var(--text-secondary)] mb-1">Status</label>
                  <select
                    id="sh-status"
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value as ShipmentStatus })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  >
                    {ALL_STATUSES.filter((s) => s !== 'All').map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sh-carrier" className="block text-[var(--text-secondary)] mb-1">Carrier *</label>
                  <input
                    id="sh-carrier"
                    type="text"
                    value={formState.carrier}
                    onChange={(e) => setFormState({ ...formState, carrier: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="sh-cargo" className="block text-[var(--text-secondary)] mb-1">Cargo Type *</label>
                  <input
                    id="sh-cargo"
                    type="text"
                    value={formState.cargoType}
                    onChange={(e) => setFormState({ ...formState, cargoType: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sh-weight" className="block text-[var(--text-secondary)] mb-1">Weight (kg) *</label>
                  <input
                    id="sh-weight"
                    type="number"
                    min={1}
                    value={formState.weightKg}
                    onChange={(e) => setFormState({ ...formState, weightKg: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="sh-value" className="block text-[var(--text-secondary)] mb-1">Cargo Value (USD) *</label>
                  <input
                    id="sh-value"
                    type="number"
                    min={1}
                    value={formState.valueUsd}
                    onChange={(e) => setFormState({ ...formState, valueUsd: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] font-mono text-[var(--text-primary)]"
                  />
                </div>
              </div>

              {formError && <p role="alert" className="text-xs text-[var(--status-critical)]">{formError}</p>}

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] cursor-pointer"
                >
                  {editingShipment ? 'Save Changes' : 'Create Shipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
