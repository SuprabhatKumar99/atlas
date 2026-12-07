export type TransportMode = 'Ocean' | 'Air' | 'Road' | 'Rail';

export type ShipmentStatus =
  | 'Pending'
  | 'Scheduled'
  | 'In Transit'
  | 'At Customs'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Delayed'
  | 'Exception';

export type Region = 'North America' | 'Europe' | 'Asia-Pacific' | 'Middle East' | 'Latin America';

export type OrderStage =
  | 'Received'
  | 'Picking'
  | 'Packing'
  | 'Ready for Dispatch'
  | 'Dispatched'
  | 'Delivered';

export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface GeoPoint {
  lat: number;
  lng: number;
  name: string;
  code: string;
  region: Region;
}

export interface TrackingEvent {
  timestamp: string;
  location: string;
  status: string;
  detail: string;
  completed: boolean;
}

export interface Shipment {
  id: string;
  trackingCode: string;
  origin: GeoPoint;
  destination: GeoPoint;
  currentCoords: { lat: number; lng: number };
  currentLocation: string;
  mode: TransportMode;
  status: ShipmentStatus;
  carrier: string;
  cargoType: string;
  weightKg: number;
  valueUsd: number;
  progress: number; // 0-100
  distanceKm: number;
  distanceRemainingKm: number;
  eta: string;
  departedAt: string;
  updatedAt: string;
  condition: 'Nominal' | 'Temperature Controlled' | 'Customs Review' | 'Weather Advisory' | 'High Priority';
  temperatureC?: number;
  co2Kg: number;
  costUsd: number;
  vehicleId: string;
  warehouseId: string;
  supplierId: string;
  routeId: string;
  orderId: string;
  waypoints: [number, number][];
  weatherAlert?: string;
  documents: { name: string; type: string; status: 'Verified' | 'Pending' }[];
  timeline: TrackingEvent[];
}

export interface Vehicle {
  id: string;
  callSign: string;
  name: string;
  mode: TransportMode;
  type: string;
  status: 'Active' | 'Idle' | 'Maintenance' | 'Alert';
  driverOrCaptain: string;
  hubId: string;
  currentCoords: { lat: number; lng: number };
  currentLocation: string;
  fuelLevelPct: number;
  healthScore: number;
  utilizationPct: number;
  mileageKm: number;
  efficiencyScore: number;
  nextMaintenanceDate: string;
  capacityTons: number;
  currentLoadTons: number;
  speedKmh: number;
  engineTempC: number;
  telemetryHistory: { time: string; fuel: number; speed: number; temp: number }[];
  maintenanceRecords: { date: string; service: string; status: 'Completed' | 'Scheduled'; costUsd: number }[];
}

export interface WarehouseZone {
  id: string;
  code: string;
  name: string;
  type: 'Receiving' | 'High-Bay Storage' | 'Cold Chain' | 'Hazmat & Bonded' | 'Cross-Dock' | 'Dispatch';
  occupancyPct: number;
  capacityPallets: number;
  usedPallets: number;
  temperatureC: number;
  status: 'Optimal' | 'Near Capacity' | 'Congested';
  skuCount: number;
  activeTasks: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  region: Region;
  coords: { lat: number; lng: number };
  utilizationPct: number;
  totalCapacityPallets: number;
  usedPallets: number;
  loadingBaysTotal: number;
  loadingBaysActive: number;
  inboundToday: number;
  outboundToday: number;
  automationLevel: 'Automated' | 'Semi-Automated' | 'Conventional';
  throughputPerHour: number;
  zones: WarehouseZone[];
  activityTimeline: { time: string; event: string; bay: string; shipmentId: string; type: 'Inbound' | 'Outbound' | 'Internal' }[];
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Electronics' | 'Industrial Machinery' | 'Pharmaceuticals' | 'Automotive Parts' | 'Consumer Goods' | 'Cold Chain Food';
  warehouseId: string;
  warehouseCode: string;
  zoneCode: string;
  quantity: number;
  reorderPoint: number;
  maxCapacity: number;
  unitCostUsd: number;
  totalValueUsd: number;
  turnoverRate: number;
  agingDays: number;
  batchNumber: string;
  status: 'In Stock' | 'Low Stock' | 'Overstock' | 'Critical Low';
  lastMovedAt: string;
  supplierId: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerIndustry: string;
  destinationCity: string;
  region: Region;
  stage: OrderStage;
  priority: 'Standard' | 'Express' | 'Critical';
  itemCount: number;
  totalValueUsd: number;
  warehouseId: string;
  shipmentId: string;
  createdAt: string;
  dispatchDate: string;
  assignee: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  country: string;
  region: Region;
  category: string;
  reliabilityScore: number;
  onTimeRatePct: number;
  avgLeadTimeDays: number;
  annualSpendUsd: number;
  activePOs: number;
  riskLevel: 'Low' | 'Moderate' | 'Elevated' | 'High';
  contractRenewal: string;
  sustainabilityRating: 'A' | 'B' | 'C';
  deliveryHistory: { month: string; onTime: number; volume: number }[];
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  warehouseId: string;
  category: string;
  units: number;
  amountUsd: number;
  status: 'Draft' | 'Submitted' | 'In Production' | 'In Transit' | 'Received';
  createdAt: string;
  expectedDate: string;
}

export interface TransportRoute {
  id: string;
  name: string;
  origin: GeoPoint;
  destination: GeoPoint;
  mode: TransportMode;
  distanceKm: number;
  avgTransitHours: number;
  costPerTonUsd: number;
  co2PerTonKg: number;
  reliabilityPct: number;
  activeShipments: number;
  waypoints: [number, number][];
}

export interface OperationalIncident {
  id: string;
  title: string;
  category: 'Weather' | 'Port Congestion' | 'Supplier Risk' | 'Customs Hold' | 'Fleet Maintenance' | 'Inventory Shortage';
  severity: Severity;
  region: Region;
  location: string;
  coords: { lat: number; lng: number };
  reportedAt: string;
  estimatedDelayHours: number;
  estimatedCostImpactUsd: number;
  affectedShipmentIds: string[];
  description: string;
  mitigationStrategy: string;
  acknowledged: boolean;
  resolved: boolean;
}

export interface AnalyticsDay {
  date: string;
  shipments: number;
  delivered: number;
  delayed: number;
  revenueUsd: number;
  expenditureUsd: number;
  costPerShipmentUsd: number;
  onTimePct: number;
  carbonTons: number;
  warehouseEfficiencyPct: number;
  oceanVolume: number;
  airVolume: number;
  roadVolume: number;
  railVolume: number;
  demandForecast: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  category: 'Shipment' | 'Warehouse' | 'Fleet' | 'Risk' | 'Order';
  severity: 'info' | 'success' | 'warning' | 'critical';
  title: string;
  detail: string;
  entityId: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'Disruption' | 'Shipment' | 'Inventory' | 'Fleet' | 'System';
  severity: Severity;
  timestamp: string;
  read: boolean;
  linkTo: string;
}
