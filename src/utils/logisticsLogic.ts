import type {
  GeoPoint,
  InventoryItem,
  OperationalIncident,
  Order,
  OrderStage,
  Shipment,
  Supplier,
  TransportMode,
  Vehicle,
  Warehouse,
} from '../data/types';
import type { AtlasDataset } from '../data/seed';

export const ORDER_STAGES: readonly OrderStage[] = [
  'Received',
  'Picking',
  'Packing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
] as const;

export function haversineDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/**
 * Operational Time Machine interpolation:
 * Computes a shipment's historical progress & coordinates for `hoursOffset` in [-24, 0],
 * where 0 is live state and -24 is 24 hours earlier.
 */
export function getTimeMachinePosition(
  shipment: Shipment,
  hoursOffset: number
): { lat: number; lng: number; progress: number } {
  const clampedOffset = Math.max(-24, Math.min(0, hoursOffset));
  // Speed factor by mode: air moves fastest in % per 24h, ocean moves steadier
  const pctPerHour =
    shipment.mode === 'Air'
      ? 2.6
      : shipment.mode === 'Road'
      ? 1.45
      : shipment.mode === 'Rail'
      ? 1.2
      : 0.68;

  const adjustedProgress =
    shipment.status === 'Pending' || shipment.status === 'Scheduled'
      ? shipment.progress
      : Math.max(0, Math.min(100, Number((shipment.progress + clampedOffset * pctPerHour).toFixed(1))));

  const waypoints = shipment.waypoints;
  if (!waypoints || waypoints.length < 2) {
    return {
      lat: shipment.currentCoords.lat,
      lng: shipment.currentCoords.lng,
      progress: adjustedProgress,
    };
  }

  const p = adjustedProgress / 100;
  const segCount = waypoints.length - 1;
  const scaled = p * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const [lat1, lng1] = waypoints[idx];
  const [lat2, lng2] = waypoints[idx + 1];

  return {
    lat: Number((lat1 + (lat2 - lat1) * localT).toFixed(4)),
    lng: Number((lng1 + (lng2 - lng1) * localT).toFixed(4)),
    progress: adjustedProgress,
  };
}

export interface RoutePlanOption {
  id: string;
  label: string;
  strategy: 'Fastest Transit' | 'Balanced Intermodal' | 'Lowest Emissions';
  mode: TransportMode;
  distanceKm: number;
  estimatedHours: number;
  costUsd: number;
  fuelLiters: number;
  co2Kg: number;
  reliabilityPct: number;
  waypoints: [number, number][];
  disclaimer: string;
}

/**
 * Deterministic Route Optimization Engine (simulated planning model, not live navigation).
 */
export function computeRouteOptions(params: {
  origin: GeoPoint;
  destination: GeoPoint;
  stops: GeoPoint[];
  cargoTons: number;
  vehicleClass: 'Heavy Electric Truck' | 'Intermodal Rail' | 'Wide-Body Freighter' | 'Container Vessel';
}): RoutePlanOption[] {
  const { origin, destination, stops, cargoTons, vehicleClass } = params;
  const chain: GeoPoint[] = [origin, ...stops, destination];

  let baseDistance = 0;
  for (let i = 0; i < chain.length - 1; i++) {
    baseDistance += Math.max(120, haversineDistanceKm(chain[i], chain[i + 1]));
  }
  const tons = Math.max(1, cargoTons);

  const buildCurve = (curveOffset: number): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const a = chain[i];
      const b = chain[i + 1];
      const segSteps = 4;
      for (let s = 0; s < segSteps; s++) {
        const t = s / segSteps;
        pts.push([
          Number((a.lat + (b.lat - a.lat) * t + Math.sin(t * Math.PI) * curveOffset).toFixed(4)),
          Number((a.lng + (b.lng - a.lng) * t).toFixed(4)),
        ]);
      }
    }
    pts.push([destination.lat, destination.lng]);
    return pts;
  };

  const vehicleMultiplier =
    vehicleClass === 'Wide-Body Freighter'
      ? 1.12
      : vehicleClass === 'Container Vessel'
      ? 0.92
      : vehicleClass === 'Intermodal Rail'
      ? 0.96
      : 1.0;

  const fastDist = Math.round(baseDistance * 1.02);
  const balancedDist = Math.round(baseDistance * 1.11);
  const ecoDist = Math.round(baseDistance * 1.19);

  return [
    {
      id: 'opt-fastest',
      label: `${origin.code} → ${destination.code} Express Air / Direct`,
      strategy: 'Fastest Transit',
      mode: fastDist > 1600 ? 'Air' : 'Road',
      distanceKm: fastDist,
      estimatedHours: Math.max(6, Math.round(fastDist / (fastDist > 1600 ? 740 : 72)) + stops.length * 3),
      costUsd: Math.round((fastDist * 1.85 * tons * vehicleMultiplier) + 950),
      fuelLiters: Math.round(fastDist * 0.42 * tons),
      co2Kg: Math.round(fastDist * (fastDist > 1600 ? 0.58 : 0.11) * tons),
      reliabilityPct: 98.4,
      waypoints: buildCurve(4.5),
      disclaimer: 'Simulated deterministic planning estimate — not real-time navigation.',
    },
    {
      id: 'opt-balanced',
      label: `${origin.code} → ${destination.code} Intermodal Balanced`,
      strategy: 'Balanced Intermodal',
      mode: balancedDist > 3800 ? 'Ocean' : 'Rail',
      distanceKm: balancedDist,
      estimatedHours: Math.max(14, Math.round(balancedDist / (balancedDist > 3800 ? 44 : 84)) + stops.length * 5),
      costUsd: Math.round((balancedDist * 0.62 * tons * vehicleMultiplier) + 620),
      fuelLiters: Math.round(balancedDist * 0.16 * tons),
      co2Kg: Math.round(balancedDist * 0.032 * tons),
      reliabilityPct: 96.1,
      waypoints: buildCurve(-2.5),
      disclaimer: 'Simulated deterministic planning estimate — not real-time navigation.',
    },
    {
      id: 'opt-eco',
      label: `${origin.code} → ${destination.code} Green Rail & Maritime`,
      strategy: 'Lowest Emissions',
      mode: ecoDist > 2600 ? 'Ocean' : 'Rail',
      distanceKm: ecoDist,
      estimatedHours: Math.max(20, Math.round(ecoDist / (ecoDist > 2600 ? 32 : 68)) + stops.length * 6),
      costUsd: Math.round((ecoDist * 0.41 * tons * vehicleMultiplier) + 480),
      fuelLiters: Math.round(ecoDist * 0.09 * tons),
      co2Kg: Math.round(ecoDist * 0.017 * tons),
      reliabilityPct: 94.7,
      waypoints: buildCurve(-6.2),
      disclaimer: 'Simulated deterministic planning estimate — not real-time navigation.',
    },
  ];
}

export interface SupplyChainXRay {
  shipment: Shipment;
  supplier: Supplier | undefined;
  vehicle: Vehicle | undefined;
  warehouse: Warehouse | undefined;
  linkedOrders: Order[];
  relatedIncidents: OperationalIncident[];
}

export function resolveSupplyChainXRay(
  shipmentId: string,
  data: Pick<AtlasDataset, 'shipments' | 'suppliers' | 'vehicles' | 'warehouses' | 'orders' | 'incidents'>
): SupplyChainXRay | null {
  const shipment = data.shipments.find((s) => s.id === shipmentId || s.trackingCode === shipmentId);
  if (!shipment) return null;

  return {
    shipment,
    supplier: data.suppliers.find((s) => s.id === shipment.supplierId),
    vehicle: data.vehicles.find((v) => v.id === shipment.vehicleId),
    warehouse: data.warehouses.find((w) => w.id === shipment.warehouseId),
    linkedOrders: data.orders.filter((o) => o.shipmentId === shipment.id || o.id === shipment.orderId),
    relatedIncidents: data.incidents.filter((inc) => inc.affectedShipmentIds.includes(shipment.id)),
  };
}

/**
 * Validates whether an order can move between two Kanban stages.
 * Allows moving one step backward or up to two steps forward (skipping impossible jumps like Received -> Delivered).
 */
export function isValidOrderStageTransition(from: OrderStage, to: OrderStage): boolean {
  if (from === to) return false;
  const fromIdx = ORDER_STAGES.indexOf(from);
  const toIdx = ORDER_STAGES.indexOf(to);
  if (fromIdx === -1 || toIdx === -1) return false;
  return toIdx >= fromIdx - 1 && toIdx <= fromIdx + 2;
}

export function serializeToCsv(headers: string[], rows: (string | number | boolean | null | undefined)[][]): string {
  const escapeCell = (val: string | number | boolean | null | undefined): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.map(escapeCell).join(',');
  const bodyLines = rows.map((r) => r.map(escapeCell).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface IntelligenceReply {
  summary: string;
  bullets: string[];
  metrics: { label: string; value: string }[];
  recommendedAction: string;
  actionRoute: string;
  actionLabel: string;
}

/**
 * Deterministic local-dataset query engine for ATLAS Intelligence.
 * Clearly operates on local demonstration datasets without claiming live LLM connectivity.
 */
export function queryAtlasIntelligence(
  question: string,
  data: {
    shipments: Shipment[];
    warehouses: Warehouse[];
    incidents: OperationalIncident[];
    suppliers: Supplier[];
    inventory: InventoryItem[];
  }
): IntelligenceReply {
  const q = question.toLowerCase();

  if (q.includes('delay') || q.includes('risk') || q.includes('exception')) {
    const atRisk = data.shipments.filter((s) => s.status === 'Delayed' || s.status === 'Exception');
    const top5 = atRisk.slice(0, 5);
    const totalVal = atRisk.reduce((sum, s) => sum + s.valueUsd, 0);
    return {
      summary: `Found ${atRisk.length} shipments currently flagged as Delayed or Exception in the demonstration dataset, representing $${(totalVal / 1_000_000).toFixed(2)}M in cargo value.`,
      bullets: top5.map(
        (s) =>
          `${s.id} (${s.origin.code} → ${s.destination.code}, ${s.mode}): ${s.status} — ${s.weatherAlert ?? s.condition}`
      ),
      metrics: [
        { label: 'At-Risk Shipments', value: String(atRisk.length) },
        { label: 'Cargo Exposure', value: `$${(totalVal / 1_000_000).toFixed(2)}M` },
        { label: 'Top Affected Mode', value: top5[0]?.mode ?? 'Ocean' },
      ],
      recommendedAction: 'Inspect affected consignments in Shipment Management and evaluate alternative intermodal corridors.',
      actionRoute: '/app/shipments',
      actionLabel: 'Open Shipment Management',
    };
  }

  if (q.includes('warehouse') || q.includes('capacity') || q.includes('storage')) {
    const sorted = [...data.warehouses].sort((a, b) => b.utilizationPct - a.utilizationPct);
    const top3 = sorted.slice(0, 3);
    const avgUtil = (
      data.warehouses.reduce((sum, w) => sum + w.utilizationPct, 0) / Math.max(1, data.warehouses.length)
    ).toFixed(1);
    return {
      summary: `${top3[0]?.name} (${top3[0]?.code}) is currently closest to maximum capacity at ${top3[0]?.utilizationPct}% utilization, compared with a network average of ${avgUtil}%.`,
      bullets: top3.map(
        (w) =>
          `${w.name} (${w.code}): ${w.utilizationPct}% utilized (${w.usedPallets.toLocaleString()} / ${w.totalCapacityPallets.toLocaleString()} pallets), ${w.loadingBaysActive}/${w.loadingBaysTotal} bays active.`
      ),
      metrics: [
        { label: 'Highest Utilization', value: `${top3[0]?.utilizationPct ?? 0}%` },
        { label: 'Network Average', value: `${avgUtil}%` },
        { label: 'Hubs Above 85%', value: String(sorted.filter((w) => w.utilizationPct >= 85).length) },
      ],
      recommendedAction: 'Inspect zone-level pallet saturation in the Warehouse Digital Twin and divert overflow cross-dock loads.',
      actionRoute: '/app/warehouses',
      actionLabel: 'Open Warehouse Digital Twin',
    };
  }

  if (q.includes('road') && q.includes('rail')) {
    const roadShipments = data.shipments.filter((s) => s.mode === 'Road');
    const railShipments = data.shipments.filter((s) => s.mode === 'Rail');
    const avgRoadCost = Math.round(
      roadShipments.reduce((s, x) => s + x.costUsd, 0) / Math.max(1, roadShipments.length)
    );
    const avgRailCost = Math.round(
      railShipments.reduce((s, x) => s + x.costUsd, 0) / Math.max(1, railShipments.length)
    );
    const avgRoadCo2 = Math.round(
      roadShipments.reduce((s, x) => s + x.co2Kg, 0) / Math.max(1, roadShipments.length)
    );
    const avgRailCo2 = Math.round(
      railShipments.reduce((s, x) => s + x.co2Kg, 0) / Math.max(1, railShipments.length)
    );
    const costDeltaPct = avgRoadCost > 0 ? Math.round(((avgRoadCost - avgRailCost) / avgRoadCost) * 100) : 0;

    return {
      summary: `Across the demonstration dataset, Rail averages $${avgRailCost.toLocaleString()} per shipment versus $${avgRoadCost.toLocaleString()} for Road (${Math.abs(costDeltaPct)}% ${costDeltaPct >= 0 ? 'lower' : 'higher'} average cost), while emitting significantly less CO2 per ton-kilometer.`,
      bullets: [
        `Road (${roadShipments.length} shipments): Avg cost $${avgRoadCost.toLocaleString()}, avg CO2 ${avgRoadCo2.toLocaleString()} kg.`,
        `Rail (${railShipments.length} shipments): Avg cost $${avgRailCost.toLocaleString()}, avg CO2 ${avgRailCo2.toLocaleString()} kg.`,
        'Intermodal rail is optimal for corridors exceeding 800 km with flexible ±12h arrival windows.',
      ],
      metrics: [
        { label: 'Avg Road Cost', value: `$${avgRoadCost.toLocaleString()}` },
        { label: 'Avg Rail Cost', value: `$${avgRailCost.toLocaleString()}` },
        { label: 'Rail CO2 Avg', value: `${avgRailCo2.toLocaleString()} kg` },
      ],
      recommendedAction: 'Model lane-specific Road vs. Rail transitions in the Route Optimization workspace.',
      actionRoute: '/app/routes',
      actionLabel: 'Open Route Optimizer',
    };
  }

  if (q.includes('disruption') || q.includes('incident') || q.includes('today')) {
    const active = data.incidents.filter((i) => !i.resolved);
    const critical = active.filter((i) => i.severity === 'Critical' || i.severity === 'High');
    const impactUsd = active.reduce((s, i) => s + i.estimatedCostImpactUsd, 0);
    return {
      summary: `There are ${active.length} active simulated operational disruptions (${critical.length} High/Critical) with an estimated combined cost exposure of $${(impactUsd / 1_000_000).toFixed(2)}M.`,
      bullets: critical.slice(0, 4).map(
        (inc) =>
          `${inc.id} [${inc.severity}] ${inc.title} (${inc.location}) — Est. +${inc.estimatedDelayHours}h delay across ${inc.affectedShipmentIds.length} shipments.`
      ),
      metrics: [
        { label: 'Active Incidents', value: String(active.length) },
        { label: 'High / Critical', value: String(critical.length) },
        { label: 'Est. Impact', value: `$${(impactUsd / 1_000_000).toFixed(2)}M` },
      ],
      recommendedAction: 'Acknowledge priority disruptions and deploy mitigation plans in Risk Monitoring.',
      actionRoute: '/app/risks',
      actionLabel: 'Open Risk Monitoring',
    };
  }

  if (q.includes('supplier') || q.includes('procurement') || q.includes('vendor')) {
    const flagged = data.suppliers
      .filter((s) => s.riskLevel === 'High' || s.riskLevel === 'Elevated')
      .sort((a, b) => a.reliabilityScore - b.reliabilityScore);
    return {
      summary: `${flagged.length} suppliers in the procurement directory require immediate review due to High or Elevated risk ratings and lead-time drift.`,
      bullets: flagged.slice(0, 5).map(
        (s) =>
          `${s.name} (${s.country}, ${s.category}): Reliability ${s.reliabilityScore}/100, On-Time ${s.onTimeRatePct}%, Lead Time ${s.avgLeadTimeDays}d [${s.riskLevel} Risk].`
      ),
      metrics: [
        { label: 'Flagged Suppliers', value: String(flagged.length) },
        { label: 'Lowest Reliability', value: `${flagged[0]?.reliabilityScore ?? 0}/100` },
        { label: 'Active POs at Risk', value: String(flagged.reduce((s, x) => s + x.activePOs, 0)) },
      ],
      recommendedAction: 'Compare secondary vendor capacity and rebalance purchase orders in Suppliers & Procurement.',
      actionRoute: '/app/suppliers',
      actionLabel: 'Open Suppliers & Procurement',
    };
  }

  if (q.includes('inventory') || q.includes('stock') || q.includes('reorder') || q.includes('sku')) {
    const criticalSkus = data.inventory.filter((i) => i.status === 'Critical Low' || i.status === 'Low Stock');
    const overstock = data.inventory.filter((i) => i.status === 'Overstock');
    return {
      summary: `${criticalSkus.length} SKUs are at or below reorder thresholds across the 12-hub network, while ${overstock.length} SKUs are currently flagged as Overstock.`,
      bullets: criticalSkus.slice(0, 4).map(
        (sku) =>
          `${sku.sku} (${sku.name}) at ${sku.warehouseCode} / ${sku.zoneCode}: ${sku.quantity} units remaining (Reorder point: ${sku.reorderPoint}).`
      ),
      metrics: [
        { label: 'Low / Critical SKUs', value: String(criticalSkus.length) },
        { label: 'Overstock SKUs', value: String(overstock.length) },
        { label: 'Total Catalog', value: String(data.inventory.length) },
      ],
      recommendedAction: 'Adjust buffer quantities or issue replenishment POs from Inventory Management.',
      actionRoute: '/app/inventory',
      actionLabel: 'Open Inventory Management',
    };
  }

  // General operational summary fallback grounded in actual dataset counts
  const inTransit = data.shipments.filter((s) => s.status === 'In Transit').length;
  const delayed = data.shipments.filter((s) => s.status === 'Delayed' || s.status === 'Exception').length;
  const activeIncidents = data.incidents.filter((i) => !i.resolved).length;
  return {
    summary: `ATLAS Network Summary (local demo dataset): ${data.shipments.length} tracked consignments (${inTransit} In Transit, ${delayed} Delayed/Exception), ${data.warehouses.length} active fulfillment hubs, and ${activeIncidents} open risk advisories.`,
    bullets: [
      `Highest warehouse saturation: ${[...data.warehouses].sort((a, b) => b.utilizationPct - a.utilizationPct)[0]?.name}.`,
      `Critical inventory items below safety threshold: ${data.inventory.filter((i) => i.status === 'Critical Low').length} SKUs.`,
      'Try asking about delayed shipments, warehouse capacity, road vs. rail costs, disruptions, or at-risk suppliers.',
    ],
    metrics: [
      { label: 'Tracked Consignments', value: String(data.shipments.length) },
      { label: 'Delayed / Exception', value: String(delayed) },
      { label: 'Open Incidents', value: String(activeIncidents) },
    ],
    recommendedAction: 'Review real-time corridor health on the Operations Command Center.',
    actionRoute: '/app',
    actionLabel: 'Return to Command Center',
  };
}
