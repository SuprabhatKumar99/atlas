import type {
  ActivityEvent,
  AnalyticsDay,
  GeoPoint,
  InventoryItem,
  NotificationItem,
  OperationalIncident,
  Order,
  OrderStage,
  PurchaseOrder,
  Region,
  Severity,
  Shipment,
  ShipmentStatus,
  Supplier,
  TransportMode,
  TransportRoute,
  Vehicle,
  Warehouse,
  WarehouseZone,
} from './types';

// Deterministic PRNG (Mulberry32) so all seeded IDs, coordinates, and metrics are consistent
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export const GLOBAL_HUBS: GeoPoint[] = [
  { lat: 51.9244, lng: 4.4777, name: 'Rotterdam Europort', code: 'RTM', region: 'Europe' },
  { lat: 1.2644, lng: 103.822, name: 'Singapore Tuas Hub', code: 'SIN', region: 'Asia-Pacific' },
  { lat: 33.7405, lng: -118.272, name: 'Los Angeles San Pedro', code: 'LAX', region: 'North America' },
  { lat: 31.2304, lng: 121.4737, name: 'Shanghai Yangshan', code: 'SHA', region: 'Asia-Pacific' },
  { lat: 53.5413, lng: 9.9841, name: 'Hamburg Elbe Terminal', code: 'HAM', region: 'Europe' },
  { lat: 25.0112, lng: 55.0615, name: 'Dubai Jebel Ali', code: 'DXB', region: 'Middle East' },
  { lat: 32.1292, lng: -81.1489, name: 'Savannah Garden City', code: 'SAV', region: 'North America' },
  { lat: 35.6295, lng: 139.7765, name: 'Tokyo Bay Intermodal', code: 'TYO', region: 'Asia-Pacific' },
  { lat: 51.2602, lng: 4.4028, name: 'Antwerp Scheldt Hub', code: 'ANR', region: 'Europe' },
  { lat: 35.1028, lng: 129.0403, name: 'Busan New Port', code: 'PUS', region: 'Asia-Pacific' },
  { lat: 41.8781, lng: -87.6298, name: 'Chicago Midwest Rail', code: 'ORD', region: 'North America' },
  { lat: 18.948, lng: 72.9508, name: 'Mumbai Nhava Sheva', code: 'BOM', region: 'Asia-Pacific' },
];

export const EXTRA_DESTINATIONS: GeoPoint[] = [
  { lat: 40.6681, lng: -74.0451, name: 'New York / Newark', code: 'EWR', region: 'North America' },
  { lat: 50.1109, lng: 8.6821, name: 'Frankfurt Air Cargo', code: 'FRA', region: 'Europe' },
  { lat: 22.3193, lng: 114.1694, name: 'Hong Kong Kwai Tsing', code: 'HKG', region: 'Asia-Pacific' },
  { lat: -23.9608, lng: -46.3336, name: 'Santos Port Terminal', code: 'SSZ', region: 'Latin America' },
  { lat: 9.3547, lng: -79.9001, name: 'Colon Panama Corridor', code: 'ONX', region: 'Latin America' },
  { lat: 29.7604, lng: -95.3698, name: 'Houston Gulf Intermodal', code: 'HOU', region: 'North America' },
  { lat: 45.4642, lng: 9.19, name: 'Milan Logistics Park', code: 'MIL', region: 'Europe' },
  { lat: 24.4539, lng: 54.3773, name: 'Abu Dhabi Khalifa Port', code: 'AUH', region: 'Middle East' },
];

function buildWaypoints(a: GeoPoint, b: GeoPoint, mode: TransportMode): [number, number][] {
  const steps = 6;
  const pts: [number, number][] = [];
  const curveAmp = mode === 'Ocean' ? -7.5 : mode === 'Air' ? 5.2 : 1.6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = a.lat + (b.lat - a.lat) * t + Math.sin(t * Math.PI) * curveAmp;
    const lng = a.lng + (b.lng - a.lng) * t;
    pts.push([Number(lat.toFixed(4)), Number(lng.toFixed(4))]);
  }
  return pts;
}

function interpolatePoint(waypoints: [number, number][], progressPct: number): { lat: number; lng: number } {
  const p = Math.max(0, Math.min(100, progressPct)) / 100;
  const segCount = waypoints.length - 1;
  const scaled = p * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const [lat1, lng1] = waypoints[idx];
  const [lat2, lng2] = waypoints[idx + 1];
  return {
    lat: Number((lat1 + (lat2 - lat1) * localT).toFixed(4)),
    lng: Number((lng1 + (lng2 - lng1) * localT).toFixed(4)),
  };
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

const WAREHOUSE_COUNTRIES = [
  'Netherlands',
  'Singapore',
  'United States',
  'China',
  'Germany',
  'UAE',
  'United States',
  'Japan',
  'Belgium',
  'South Korea',
  'United States',
  'India',
];

const CARRIERS: Record<TransportMode, string[]> = {
  Ocean: ['Maersk Intermodal', 'Nordic Maritime Line', 'Pacific Meridian Shipping', 'Atlas Ocean Lines'],
  Air: ['Lufthansa Cargo', 'Atlas Aero Freight', 'Nippon Sky Cargo', 'Emirates SkyBridge'],
  Road: ['EuroTrans Express', 'Vanguard Freightways', 'Continental Ground', 'Pacific Interline'],
  Rail: ['TransEurasia Rail', 'Midwest Freight Rail', 'Alpine Corridor Rail', 'Union Intermodal'],
};

const CARGO_TYPES = [
  'Semiconductor Wafers',
  'Precision Medical Devices',
  'EV Battery Modules',
  'Industrial Robotics Assemblies',
  'Cold-Chain Biologics',
  'Aerospace Avionics',
  'Automotive Powertrain Units',
  'Photovoltaic Solar Panels',
  'High-Density Server Racks',
  'Specialty Chemicals (Class 9)',
  'Consumer Audio Hardware',
  'Optical Fiber Telemetry Kits',
];

const SUPPLIER_PREFIXES = [
  'Kestrel', 'Meridian', 'Aurelia', 'Vektor', 'Helios', 'Nordic', 'Takeda', 'Caspian',
  'Solstice', 'Boreal', 'Veridian', 'Stratos', 'Orbis', 'Kuroda', 'Sovereign', 'Valence',
  'Alpen', 'Pacific', 'Atlas', 'Rhein', 'SinoTech', 'Corvus', 'Polaris', 'Nexon',
  'Vanguard', 'Eurasia', 'Saffron', 'Hyperion', 'Bayside', 'Halcyon', 'Zircon', 'Arcturus',
  'Canton', 'Lumen', 'Cinder', 'Onyx', 'Terra', 'Kyoto', 'Rhone', 'Cobalt',
];

const SUPPLIER_SUFFIXES = [
  'Microelectronics', 'Precision Systems', 'Pharma Logistics', 'Industrial Works',
  'Components GmbH', 'Materials Corp', 'Manufacturing', 'Mobility Tech',
];

const SKU_ADJECTIVES = ['Modular', 'Precision', 'Thermal', 'Industrial', 'Optical', 'Automated', 'Composite', 'Cryogenic'];
const SKU_NOUNS = ['Actuator', 'Inverter', 'Controller', 'Sensor Array', 'Valve Unit', 'Cell Pack', 'Transceiver', 'Chiller Core', 'Bearing Kit', 'Drive Assembly'];
const INVENTORY_CATEGORIES: InventoryItem['category'][] = [
  'Electronics',
  'Industrial Machinery',
  'Pharmaceuticals',
  'Automotive Parts',
  'Consumer Goods',
  'Cold Chain Food',
];

const CUSTOMERS = [
  { name: 'Helios Medical Group', industry: 'Pharmaceuticals' },
  { name: 'Nordic Mobility Systems', industry: 'Automotive' },
  { name: 'Kestrel Consumer Retail', industry: 'Retail' },
  { name: 'Aurelia Electronics Corp', industry: 'Electronics' },
  { name: 'Boreal Industrial Robotics', industry: 'Manufacturing' },
  { name: 'Verdant Cold-Chain Foods', industry: 'Food & Beverages' },
  { name: 'Vektor Commerce Networks', industry: 'E-commerce' },
  { name: 'TerraGrow AgriTech', industry: 'Agriculture' },
];

const DRIVERS = [
  'M. Lindqvist', 'K. Takahashi', 'R. Morales', 'D. Vance', 'S. Al-Mansoor',
  'L. Chen', 'H. Becker', 'P. Nair', 'E. Kowalski', 'J. Okafor',
  'A. Rossi', 'C. Park', 'T. Henderson', 'N. Dubois',
];

export interface AtlasDataset {
  warehouses: Warehouse[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  vehicles: Vehicle[];
  routes: TransportRoute[];
  shipments: Shipment[];
  inventory: InventoryItem[];
  orders: Order[];
  incidents: OperationalIncident[];
  analytics: AnalyticsDay[];
  activities: ActivityEvent[];
  notifications: NotificationItem[];
}

export function generateSeedDataset(): AtlasDataset {
  const rng = createRng(20261206);
  const baseDate = new Date('2026-12-06T12:00:00Z');

  // 1. 12 Global Warehouses with SVG Digital Twin Zones
  const warehouses: Warehouse[] = GLOBAL_HUBS.map((hub, idx) => {
    const totalCapacityPallets = randInt(rng, 14000, 36000);
    // Make Singapore & Rotterdam intentionally near capacity so Intelligence queries find concrete hotspots
    const baseUtil = idx === 1 ? 94.2 : idx === 0 ? 89.5 : idx === 3 ? 86.4 : randInt(rng, 64, 84) + Number(rng().toFixed(1));
    const utilizationPct = Math.min(97, Number(baseUtil.toFixed(1)));
    const usedPallets = Math.round((totalCapacityPallets * utilizationPct) / 100);

    const zoneSpecs: {
      code: string;
      name: string;
      type: WarehouseZone['type'];
      x: number;
      y: number;
      width: number;
      height: number;
      temp: number;
    }[] = [
      { code: 'Z-RCV', name: 'Inbound Receiving Dock', type: 'Receiving', x: 20, y: 20, width: 170, height: 110, temp: 18 },
      { code: 'Z-A01', name: 'High-Bay Racking Alpha', type: 'High-Bay Storage', x: 210, y: 20, width: 210, height: 145, temp: 19 },
      { code: 'Z-A02', name: 'High-Bay Racking Beta', type: 'High-Bay Storage', x: 440, y: 20, width: 210, height: 145, temp: 19 },
      { code: 'Z-CLD', name: 'Cold-Chain Vault (-18°C)', type: 'Cold Chain', x: 670, y: 20, width: 190, height: 145, temp: -18 },
      { code: 'Z-XDK', name: 'Automated Cross-Dock', type: 'Cross-Dock', x: 20, y: 150, width: 170, height: 120, temp: 18 },
      { code: 'Z-HZM', name: 'Bonded & Customs Vault', type: 'Hazmat & Bonded', x: 210, y: 185, width: 280, height: 135, temp: 16 },
      { code: 'Z-DSP', name: 'Outbound Dispatch Staging', type: 'Dispatch', x: 510, y: 185, width: 350, height: 135, temp: 18 },
    ];

    const zones: WarehouseZone[] = zoneSpecs.map((z, zIdx) => {
      const zOcc = Math.max(42, Math.min(98, Math.round(utilizationPct + randInt(rng, -12, 9))));
      const zCap = Math.round(totalCapacityPallets / zoneSpecs.length);
      return {
        id: `WH-${String(idx + 1).padStart(2, '0')}-${z.code}`,
        code: z.code,
        name: z.name,
        type: z.type,
        occupancyPct: zOcc,
        capacityPallets: zCap,
        usedPallets: Math.round((zCap * zOcc) / 100),
        temperatureC: z.temp,
        status: zOcc >= 90 ? 'Congested' : zOcc >= 80 ? 'Near Capacity' : 'Optimal',
        skuCount: randInt(rng, 24, 96) + zIdx * 3,
        activeTasks: randInt(rng, 6, 38),
        x: z.x,
        y: z.y,
        width: z.width,
        height: z.height,
      };
    });

    const baysTotal = randInt(rng, 18, 36);
    return {
      id: `WH-${String(idx + 1).padStart(2, '0')}`,
      code: hub.code,
      name: `${hub.name} Fulfillment Hub`,
      city: hub.name.split(' ')[0],
      country: WAREHOUSE_COUNTRIES[idx],
      region: hub.region,
      coords: { lat: hub.lat, lng: hub.lng },
      utilizationPct,
      totalCapacityPallets,
      usedPallets,
      loadingBaysTotal: baysTotal,
      loadingBaysActive: Math.min(baysTotal, Math.round(baysTotal * (0.62 + rng() * 0.3))),
      inboundToday: randInt(rng, 34, 118),
      outboundToday: randInt(rng, 42, 134),
      automationLevel: idx % 3 === 0 ? 'Automated' : idx % 3 === 1 ? 'Semi-Automated' : 'Conventional',
      throughputPerHour: randInt(rng, 420, 1380),
      zones,
      activityTimeline: [
        { time: '11:42 UTC', event: 'Container batch unloaded & scanned via RFID gantry', bay: 'Bay 04', shipmentId: `ATL-2026-${String(idx * 8 + 1).padStart(4, '0')}`, type: 'Inbound' },
        { time: '11:15 UTC', event: 'Autonomous pallet transfer to High-Bay Alpha', bay: 'Z-A01', shipmentId: `ATL-2026-${String(idx * 8 + 2).padStart(4, '0')}`, type: 'Internal' },
        { time: '10:48 UTC', event: 'Express dispatch manifest sealed & released', bay: 'Bay 12', shipmentId: `ATL-2026-${String(idx * 8 + 3).padStart(4, '0')}`, type: 'Outbound' },
        { time: '10:05 UTC', event: 'Cold-chain thermal verification logged (-18.2°C)', bay: 'Z-CLD', shipmentId: `ATL-2026-${String(idx * 8 + 4).padStart(4, '0')}`, type: 'Internal' },
        { time: '09:30 UTC', event: 'Customs bonded seal inspection cleared', bay: 'Z-HZM', shipmentId: `ATL-2026-${String(idx * 8 + 5).padStart(4, '0')}`, type: 'Inbound' },
      ],
    };
  });

  // 2. 40 Suppliers
  const supplierCountries: { country: string; region: Region }[] = [
    { country: 'Germany', region: 'Europe' },
    { country: 'Japan', region: 'Asia-Pacific' },
    { country: 'United States', region: 'North America' },
    { country: 'South Korea', region: 'Asia-Pacific' },
    { country: 'Netherlands', region: 'Europe' },
    { country: 'Singapore', region: 'Asia-Pacific' },
    { country: 'UAE', region: 'Middle East' },
    { country: 'China', region: 'Asia-Pacific' },
    { country: 'Mexico', region: 'Latin America' },
    { country: 'India', region: 'Asia-Pacific' },
  ];

  const suppliers: Supplier[] = Array.from({ length: 40 }, (_, idx) => {
    const geo = supplierCountries[idx % supplierCountries.length];
    const reliability = idx < 4 ? randInt(rng, 68, 79) : randInt(rng, 84, 99);
    const riskLevel: Supplier['riskLevel'] =
      reliability < 75 ? 'High' : reliability < 82 ? 'Elevated' : reliability < 90 ? 'Moderate' : 'Low';
    return {
      id: `SUP-${String(idx + 1).padStart(3, '0')}`,
      code: `${SUPPLIER_PREFIXES[idx].slice(0, 3).toUpperCase()}-${100 + idx}`,
      name: `${SUPPLIER_PREFIXES[idx]} ${SUPPLIER_SUFFIXES[idx % SUPPLIER_SUFFIXES.length]}`,
      country: geo.country,
      region: geo.region,
      category: INVENTORY_CATEGORIES[idx % INVENTORY_CATEGORIES.length],
      reliabilityScore: reliability,
      onTimeRatePct: Math.min(99.5, Number((reliability + (rng() * 3 - 1.5)).toFixed(1))),
      avgLeadTimeDays: randInt(rng, 5, 26),
      annualSpendUsd: randInt(rng, 420000, 8900000),
      activePOs: randInt(rng, 2, 19),
      riskLevel,
      contractRenewal: `2027-${String((idx % 12) + 1).padStart(2, '0')}-15`,
      sustainabilityRating: reliability >= 92 ? 'A' : reliability >= 82 ? 'B' : 'C',
      deliveryHistory: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => ({
        month,
        onTime: Math.max(60, Math.min(100, reliability + randInt(rng, -5, 4))),
        volume: randInt(rng, 45, 240),
      })),
    };
  });

  // 3. Initial Purchase Orders
  const poStatuses: PurchaseOrder['status'][] = ['Draft', 'Submitted', 'In Production', 'In Transit', 'Received'];
  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 32 }, (_, idx) => {
    const sup = suppliers[idx % suppliers.length];
    const wh = warehouses[idx % warehouses.length];
    return {
      id: `PO-2026-${String(4100 + idx)}`,
      supplierId: sup.id,
      supplierName: sup.name,
      warehouseId: wh.id,
      category: sup.category,
      units: randInt(rng, 180, 4200),
      amountUsd: randInt(rng, 32000, 480000),
      status: poStatuses[idx % poStatuses.length],
      createdAt: new Date(baseDate.getTime() - randInt(rng, 2, 24) * 86400000).toISOString().slice(0, 10),
      expectedDate: new Date(baseDate.getTime() + randInt(rng, 3, 21) * 86400000).toISOString().slice(0, 10),
    };
  });

  // 4. 80 Fleet Vehicles
  const vehicleModes: TransportMode[] = ['Road', 'Road', 'Ocean', 'Air', 'Rail'];
  const vehicleTypes: Record<TransportMode, string[]> = {
    Ocean: ['ULCV Container Ship (18,000 TEU)', 'Panamax Feeder Vessel'],
    Air: ['B777F Long-Haul Freighter', 'A330-200F Cargo Jet'],
    Road: ['Autonomous Electric Semi-Truck', 'Heavy Intermodal Tractor-Trailer', 'Cold-Chain Reefer Truck'],
    Rail: ['Dual-Mode Intermodal Locomotive', 'High-Capacity Freight Consist'],
  };

  const vehicles: Vehicle[] = Array.from({ length: 80 }, (_, idx) => {
    const mode = vehicleModes[idx % vehicleModes.length];
    const hub = GLOBAL_HUBS[idx % GLOBAL_HUBS.length];
    const statusRoll = rng();
    const status: Vehicle['status'] =
      statusRoll < 0.72 ? 'Active' : statusRoll < 0.86 ? 'Idle' : statusRoll < 0.95 ? 'Maintenance' : 'Alert';
    const capTons = mode === 'Ocean' ? 140000 : mode === 'Rail' ? 3600 : mode === 'Air' ? 105 : 28;
    const util = status === 'Active' ? randInt(rng, 68, 96) : status === 'Idle' ? randInt(rng, 10, 35) : 0;
    const fuel = randInt(rng, 22, 98);
    const health = status === 'Alert' ? randInt(rng, 52, 68) : status === 'Maintenance' ? randInt(rng, 65, 78) : randInt(rng, 84, 99);
    const prefix = mode === 'Ocean' ? 'MV' : mode === 'Air' ? 'AF' : mode === 'Rail' ? 'RL' : 'TR';

    return {
      id: `VEH-${String(idx + 1).padStart(3, '0')}`,
      callSign: `${prefix}-${1000 + idx * 7}`,
      name: `${prefix === 'MV' ? 'Atlas Meridian' : prefix === 'AF' ? 'AeroFreight' : prefix === 'RL' ? 'Corridor Express' : 'Vanguard Hauler'} #${idx + 1}`,
      mode,
      type: pick(rng, vehicleTypes[mode]),
      status,
      driverOrCaptain: DRIVERS[idx % DRIVERS.length],
      hubId: warehouses[idx % warehouses.length].id,
      currentCoords: {
        lat: Number((hub.lat + (rng() - 0.5) * 6).toFixed(4)),
        lng: Number((hub.lng + (rng() - 0.5) * 8).toFixed(4)),
      },
      currentLocation: `${hub.name.split(' ')[0]} Sector`,
      fuelLevelPct: fuel,
      healthScore: health,
      utilizationPct: util,
      mileageKm: randInt(rng, 18000, 420000),
      efficiencyScore: randInt(rng, 76, 98),
      nextMaintenanceDate: new Date(baseDate.getTime() + randInt(rng, 4, 60) * 86400000).toISOString().slice(0, 10),
      capacityTons: capTons,
      currentLoadTons: Math.round((capTons * util) / 100),
      speedKmh: status === 'Active' ? (mode === 'Air' ? 845 : mode === 'Rail' ? 104 : mode === 'Road' ? 86 : 38) : 0,
      engineTempC: status === 'Alert' ? 104 : randInt(rng, 72, 91),
      telemetryHistory: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'].map((time, ti) => ({
        time,
        fuel: Math.max(12, Math.min(100, fuel + (5 - ti) * 3)),
        speed: status === 'Active' ? randInt(rng, 55, 95) : 0,
        temp: randInt(rng, 74, status === 'Alert' ? 106 : 92),
      })),
      maintenanceRecords: [
        { date: '2026-11-12', service: 'Telemetry & Brake Diagnostics', status: 'Completed', costUsd: randInt(rng, 1200, 4800) },
        { date: '2026-09-28', service: 'Propulsion & Fluid Overhaul', status: 'Completed', costUsd: randInt(rng, 2400, 9200) },
        { date: '2027-01-14', service: 'Scheduled Q1 Preventive Inspection', status: 'Scheduled', costUsd: randInt(rng, 1500, 5200) },
      ],
    };
  });

  // 5. 30 Transportation Routes
  const routeModeCycle: TransportMode[] = ['Ocean', 'Air', 'Rail', 'Road'];
  const allPoints = [...GLOBAL_HUBS, ...EXTRA_DESTINATIONS];
  const routes: TransportRoute[] = Array.from({ length: 30 }, (_, idx) => {
    const origin = GLOBAL_HUBS[idx % GLOBAL_HUBS.length];
    const dest = allPoints[(idx * 3 + 5) % allPoints.length];
    const safeDest = dest.code === origin.code ? allPoints[(idx + 2) % allPoints.length] : dest;
    const distanceKm = Math.max(480, haversineKm(origin, safeDest));
    const mode: TransportMode =
      distanceKm > 5500 ? (idx % 3 === 0 ? 'Air' : 'Ocean') : distanceKm > 1800 ? routeModeCycle[idx % 4] : idx % 2 === 0 ? 'Road' : 'Rail';
    const speedKmh = mode === 'Air' ? 780 : mode === 'Rail' ? 82 : mode === 'Road' ? 68 : 34;
    const costPerTon = mode === 'Air' ? 1420 : mode === 'Road' ? 340 : mode === 'Rail' ? 195 : 118;
    const co2PerTon = mode === 'Air' ? 602 : mode === 'Road' ? 96 : mode === 'Rail' ? 28 : 16;

    return {
      id: `RT-${String(idx + 1).padStart(2, '0')}`,
      name: `${origin.code} → ${safeDest.code} ${mode} Corridor`,
      origin,
      destination: safeDest,
      mode,
      distanceKm,
      avgTransitHours: Math.max(8, Math.round(distanceKm / speedKmh)),
      costPerTonUsd: Math.round(costPerTon * (0.85 + rng() * 0.3)),
      co2PerTonKg: Math.round((distanceKm / 1000) * co2PerTon),
      reliabilityPct: Number((91 + rng() * 8.2).toFixed(1)),
      activeShipments: randInt(rng, 4, 18),
      waypoints: buildWaypoints(origin, safeDest, mode),
    };
  });

  // 6. 250 Interconnected Shipments
  const statusWeights: ShipmentStatus[] = [
    'In Transit', 'In Transit', 'In Transit', 'In Transit', 'In Transit',
    'Delivered', 'Delivered',
    'At Customs', 'Out for Delivery', 'Scheduled', 'Pending',
    'Delayed', 'Exception',
  ];

  const shipments: Shipment[] = Array.from({ length: 250 }, (_, idx) => {
    const route = routes[idx % routes.length];
    const mode = route.mode;
    // Ensure first 5 showcase shipments have distinct, rich states for demos and public tracking
    let status: ShipmentStatus = pick(rng, statusWeights);
    if (idx === 0) status = 'In Transit';
    if (idx === 1) status = 'Delayed';
    if (idx === 2) status = 'At Customs';
    if (idx === 3) status = 'Out for Delivery';
    if (idx === 4) status = 'Exception';

    const progress =
      status === 'Delivered'
        ? 100
        : status === 'Pending'
        ? 0
        : status === 'Scheduled'
        ? 5
        : status === 'Out for Delivery'
        ? randInt(rng, 88, 97)
        : status === 'Delayed' || status === 'Exception'
        ? randInt(rng, 35, 74)
        : randInt(rng, 18, 86);

    const currentCoords = interpolatePoint(route.waypoints, progress);
    const weightKg = randInt(rng, 450, 28500);
    const valueUsd = randInt(rng, 24000, 1450000);
    const distanceRemainingKm = Math.round(route.distanceKm * ((100 - progress) / 100));
    const etaOffsetHours =
      status === 'Delivered'
        ? -randInt(rng, 2, 72)
        : status === 'Delayed' || status === 'Exception'
        ? randInt(rng, 18, 96)
        : Math.max(4, Math.round((route.avgTransitHours * (100 - progress)) / 100));
    const departedHoursAgo = Math.max(6, Math.round((route.avgTransitHours * progress) / 100) + 4);
    const etaDate = new Date(baseDate.getTime() + etaOffsetHours * 3600000);
    const depDate = new Date(baseDate.getTime() - departedHoursAgo * 3600000);

    const vehicle = vehicles[idx % vehicles.length];
    const warehouse = warehouses[idx % warehouses.length];
    const supplier = suppliers[idx % suppliers.length];
    const cargoType = CARGO_TYPES[idx % CARGO_TYPES.length];
    const isCold = cargoType.includes('Cold') || cargoType.includes('Medical');
    const co2Factor = mode === 'Air' ? 0.6 : mode === 'Road' ? 0.096 : mode === 'Rail' ? 0.028 : 0.016;
    const co2Kg = Math.max(12, Math.round((weightKg / 1000) * route.distanceKm * co2Factor));
    const costUsd = Math.max(850, Math.round((weightKg / 1000) * route.costPerTonUsd + 640));

    const id = `ATL-2026-${String(idx + 1).padStart(4, '0')}`;
    const weatherAlert =
      status === 'Delayed' || status === 'Exception'
        ? pick(rng, [
            'North Atlantic gale advisory (+14h transit)',
            'Port berth congestion at terminal approach',
            'Cross-border customs documentation hold',
            'Typhoon corridor rerouting in effect',
          ])
        : undefined;

    const timeline = [
      {
        timestamp: new Date(depDate.getTime() - 5 * 3600000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
        location: route.origin.name,
        status: 'Manifest Verified',
        detail: `Bill of lading & customs pre-clearance issued via ${supplier.name}.`,
        completed: true,
      },
      {
        timestamp: depDate.toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
        location: route.origin.name,
        status: `Departed Origin (${mode})`,
        detail: `Loaded aboard ${vehicle.callSign} under ${pick(rng, CARRIERS[mode])}.`,
        completed: progress > 5,
      },
      {
        timestamp: new Date(depDate.getTime() + (departedHoursAgo * 0.55) * 3600000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
        location: `${currentCoords.lat.toFixed(2)}°N, ${currentCoords.lng.toFixed(2)}°E`,
        status: status === 'At Customs' ? 'Customs Inspection Gate' : 'Corridor Waypoint Cleared',
        detail: weatherAlert ?? 'Telemetry nominal; seal integrity & route cadence confirmed.',
        completed: progress >= 45,
      },
      {
        timestamp: etaDate.toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
        location: route.destination.name,
        status: status === 'Delivered' ? 'Delivered & Signed' : 'Scheduled Hub Arrival',
        detail: `Allocated to ${warehouse.name} inbound staging.`,
        completed: status === 'Delivered',
      },
    ];

    return {
      id,
      trackingCode: id,
      origin: route.origin,
      destination: route.destination,
      currentCoords,
      currentLocation:
        progress >= 95
          ? route.destination.name
          : progress <= 8
          ? route.origin.name
          : `${route.origin.code}–${route.destination.code} Sector (${currentCoords.lat.toFixed(1)}°, ${currentCoords.lng.toFixed(1)}°)`,
      mode,
      status,
      carrier: pick(rng, CARRIERS[mode]),
      cargoType,
      weightKg,
      valueUsd,
      progress,
      distanceKm: route.distanceKm,
      distanceRemainingKm,
      eta: etaDate.toISOString(),
      departedAt: depDate.toISOString(),
      updatedAt: new Date(baseDate.getTime() - randInt(rng, 2, 58) * 60000).toISOString(),
      condition: weatherAlert
        ? 'Weather Advisory'
        : status === 'At Customs'
        ? 'Customs Review'
        : isCold
        ? 'Temperature Controlled'
        : idx % 7 === 0
        ? 'High Priority'
        : 'Nominal',
      temperatureC: isCold ? Number((-18 + rng() * 1.4).toFixed(1)) : Number((16 + rng() * 5).toFixed(1)),
      co2Kg,
      costUsd,
      vehicleId: vehicle.id,
      warehouseId: warehouse.id,
      supplierId: supplier.id,
      routeId: route.id,
      orderId: `ORD-2026-${String((idx % 150) + 1).padStart(4, '0')}`,
      waypoints: route.waypoints,
      weatherAlert,
      documents: [
        { name: `BOL-${id}.pdf`, type: 'Bill of Lading', status: 'Verified' },
        { name: `CI-${id}.pdf`, type: 'Commercial Invoice', status: 'Verified' },
        { name: `CUS-${id}.xml`, type: 'Customs Declaration', status: status === 'At Customs' ? 'Pending' : 'Verified' },
      ],
      timeline,
    };
  });

  // 7. 500 Inventory Items across 12 warehouses
  const inventory: InventoryItem[] = Array.from({ length: 500 }, (_, idx) => {
    const wh = warehouses[idx % warehouses.length];
    const zone = wh.zones[idx % wh.zones.length];
    const category = INVENTORY_CATEGORIES[idx % INVENTORY_CATEGORIES.length];
    const reorderPoint = randInt(rng, 60, 240);
    const maxCapacity = reorderPoint * randInt(rng, 4, 8);
    const roll = rng();
    const quantity =
      roll < 0.08
        ? randInt(rng, 8, Math.max(12, Math.floor(reorderPoint * 0.45)))
        : roll < 0.2
        ? randInt(rng, Math.floor(reorderPoint * 0.5), reorderPoint)
        : roll > 0.9
        ? Math.round(maxCapacity * (0.96 + rng() * 0.14))
        : randInt(rng, reorderPoint + 20, Math.round(maxCapacity * 0.85));

    const unitCostUsd = randInt(rng, 24, 1850);
    const status: InventoryItem['status'] =
      quantity < reorderPoint * 0.5
        ? 'Critical Low'
        : quantity <= reorderPoint
        ? 'Low Stock'
        : quantity >= maxCapacity * 0.95
        ? 'Overstock'
        : 'In Stock';

    return {
      id: `INV-${String(idx + 1).padStart(4, '0')}`,
      sku: `SKU-${wh.code}-${String(1000 + idx)}`,
      name: `${SKU_ADJECTIVES[idx % SKU_ADJECTIVES.length]} ${SKU_NOUNS[(idx * 3) % SKU_NOUNS.length]} Mk-${(idx % 5) + 1}`,
      category,
      warehouseId: wh.id,
      warehouseCode: wh.code,
      zoneCode: zone.code,
      quantity,
      reorderPoint,
      maxCapacity,
      unitCostUsd,
      totalValueUsd: quantity * unitCostUsd,
      turnoverRate: Number((2.4 + rng() * 9.8).toFixed(1)),
      agingDays: randInt(rng, 4, 145),
      batchNumber: `BTH-26${String((idx % 12) + 1).padStart(2, '0')}-${String(100 + (idx % 899))}`,
      status,
      lastMovedAt: new Date(baseDate.getTime() - randInt(rng, 1, 120) * 3600000).toISOString(),
      supplierId: suppliers[idx % suppliers.length].id,
    };
  });

  // 8. 150 Orders linked to shipments & Kanban stages
  const orderStages: OrderStage[] = [
    'Received',
    'Picking',
    'Packing',
    'Ready for Dispatch',
    'Dispatched',
    'Delivered',
  ];
  const priorities: Order['priority'][] = ['Standard', 'Standard', 'Express', 'Critical'];
  const orders: Order[] = Array.from({ length: 150 }, (_, idx) => {
    const customer = CUSTOMERS[idx % CUSTOMERS.length];
    const shipment = shipments[idx % shipments.length];
    const stage = orderStages[idx % orderStages.length];
    return {
      id: `ORD-2026-${String(idx + 1).padStart(4, '0')}`,
      orderNumber: `ORD-2026-${String(idx + 1).padStart(4, '0')}`,
      customerName: customer.name,
      customerIndustry: customer.industry,
      destinationCity: shipment.destination.name,
      region: shipment.destination.region,
      stage,
      priority: priorities[idx % priorities.length],
      itemCount: randInt(rng, 12, 480),
      totalValueUsd: randInt(rng, 14500, 420000),
      warehouseId: shipment.warehouseId,
      shipmentId: shipment.id,
      createdAt: new Date(baseDate.getTime() - randInt(rng, 1, 14) * 86400000).toISOString().slice(0, 10),
      dispatchDate: new Date(baseDate.getTime() + randInt(rng, 0, 7) * 86400000).toISOString().slice(0, 10),
      assignee: DRIVERS[idx % DRIVERS.length],
    };
  });

  // 9. 25 Operational Incidents
  const incidentTemplates: {
    title: string;
    category: OperationalIncident['category'];
    severity: Severity;
    hubIdx: number;
    mitigation: string;
  }[] = [
    {
      title: 'North Atlantic Storm Front — Berth Delay',
      category: 'Weather',
      severity: 'Critical',
      hubIdx: 0,
      mitigation: 'Reroute high-priority European cargo via Antwerp rail feeder and shift vessel slot +12h.',
    },
    {
      title: 'Malacca Strait Container Berth Queue',
      category: 'Port Congestion',
      severity: 'High',
      hubIdx: 1,
      mitigation: 'Activate Tuas Terminal auxiliary night crane allocation and prioritize cold-chain containers.',
    },
    {
      title: 'San Pedro Drayage Gate Congestion',
      category: 'Port Congestion',
      severity: 'High',
      hubIdx: 2,
      mitigation: 'Dispatch off-peak electric drayage window (22:00–04:00 PST) and rebalance to Chicago Rail.',
    },
    {
      title: 'East China Sea Typhoon Corridor Watch',
      category: 'Weather',
      severity: 'Critical',
      hubIdx: 3,
      mitigation: 'Divert air-critical semiconductor loads to Tokyo Bay charter and hold Yangshan feeder departure 18h.',
    },
    {
      title: 'Elbe River Low-Water Draft Restriction',
      category: 'Weather',
      severity: 'Medium',
      hubIdx: 4,
      mitigation: 'Split heavy barge loads across Hamburg intermodal rail corridor.',
    },
    {
      title: 'Customs Automated Manifest Audit Hold',
      category: 'Customs Hold',
      severity: 'High',
      hubIdx: 5,
      mitigation: 'Submit harmonized tariff addendum via ATLAS digital customs broker desk.',
    },
    {
      title: 'Tier-1 Semiconductor Supplier Lead-Time Slip',
      category: 'Supplier Risk',
      severity: 'High',
      hubIdx: 7,
      mitigation: 'Trigger secondary safety-stock drawdown from Busan Hub and issue expedited PO split.',
    },
    {
      title: 'Cold-Chain Cryo-Reefer Thermal Variance',
      category: 'Fleet Maintenance',
      severity: 'Critical',
      hubIdx: 6,
      mitigation: 'Transfer biologics pallets to standby reefer unit TR-1042 at Savannah Cross-Dock.',
    },
    {
      title: 'Midwest Rail Switch Signal Outage',
      category: 'Fleet Maintenance',
      severity: 'Medium',
      hubIdx: 10,
      mitigation: 'Re-route intermodal consist via southern bypass track; notify regional receivers of +4h ETA.',
    },
    {
      title: 'Critical Low Buffer — EV Battery Modules',
      category: 'Inventory Shortage',
      severity: 'High',
      hubIdx: 8,
      mitigation: 'Reallocate 420 surplus units from Rotterdam Z-A01 to Antwerp dispatch staging.',
    },
  ];

  const delayedIds = shipments.filter((s) => s.status === 'Delayed' || s.status === 'Exception').map((s) => s.id);
  const incidents: OperationalIncident[] = Array.from({ length: 25 }, (_, idx) => {
    const tpl = incidentTemplates[idx % incidentTemplates.length];
    const hub = GLOBAL_HUBS[(tpl.hubIdx + Math.floor(idx / 10)) % GLOBAL_HUBS.length];
    const affectedCount = randInt(rng, 2, 5);
    const affectedShipmentIds = Array.from({ length: affectedCount }, (_, k) =>
      delayedIds[(idx * 2 + k) % Math.max(1, delayedIds.length)] ?? shipments[k].id
    );
    return {
      id: `INC-2026-${String(idx + 1).padStart(3, '0')}`,
      title: idx < 10 ? tpl.title : `${tpl.title} — Sector ${idx - 9}`,
      category: tpl.category,
      severity: idx < 14 ? tpl.severity : idx % 2 === 0 ? 'Low' : 'Medium',
      region: hub.region,
      location: hub.name,
      coords: {
        lat: Number((hub.lat + (rng() - 0.5) * 2.4).toFixed(4)),
        lng: Number((hub.lng + (rng() - 0.5) * 2.4).toFixed(4)),
      },
      reportedAt: new Date(baseDate.getTime() - randInt(rng, 1, 48) * 3600000).toISOString(),
      estimatedDelayHours: randInt(rng, 4, 36),
      estimatedCostImpactUsd: randInt(rng, 18000, 290000),
      affectedShipmentIds,
      description: `Simulated operational advisory affecting ${affectedCount} active shipments transiting ${hub.name} (${hub.region}).`,
      mitigationStrategy: tpl.mitigation,
      acknowledged: idx >= 14,
      resolved: idx >= 20,
    };
  });

  // 10. 90 Days of Internally Consistent Historical Analytics
  const analytics: AnalyticsDay[] = Array.from({ length: 90 }, (_, idx) => {
    const d = new Date(baseDate.getTime() - (89 - idx) * 86400000);
    const seasonal = Math.sin((idx / 90) * Math.PI * 3) * 42;
    const trend = idx * 0.65;
    const total = Math.round(390 + seasonal + trend + randInt(rng, -18, 22));
    const onTimePct = Number((94.8 + Math.sin(idx / 7) * 1.4 + rng() * 0.9).toFixed(1));
    const delayed = Math.max(6, Math.round(total * ((100 - onTimePct) / 100)));
    const delivered = total - delayed;
    const oceanVolume = Math.round(total * 0.42);
    const roadVolume = Math.round(total * 0.28);
    const railVolume = Math.round(total * 0.17);
    const airVolume = total - oceanVolume - roadVolume - railVolume;
    const costPerShipmentUsd = Math.round(1820 + Math.cos(idx / 11) * 95 + randInt(rng, -40, 40));
    const expenditureUsd = total * costPerShipmentUsd;
    const revenueUsd = Math.round(expenditureUsd * (1.26 + rng() * 0.06));
    const carbonTons = Number((oceanVolume * 0.42 + roadVolume * 0.88 + railVolume * 0.31 + airVolume * 2.45).toFixed(1));

    return {
      date: d.toISOString().slice(0, 10),
      shipments: total,
      delivered,
      delayed,
      revenueUsd,
      expenditureUsd,
      costPerShipmentUsd,
      onTimePct: Math.min(99.2, onTimePct),
      carbonTons,
      warehouseEfficiencyPct: Number((76 + Math.sin(idx / 9) * 4.5 + rng() * 2.2).toFixed(1)),
      oceanVolume,
      airVolume,
      roadVolume,
      railVolume,
      demandForecast: Math.round(total * (1.04 + Math.sin(idx / 12) * 0.05)),
    };
  });

  // 11. Global Pulse Activity Feed
  const activities: ActivityEvent[] = [
    { id: 'ACT-01', timestamp: '11:58 UTC', category: 'Shipment', severity: 'info', title: 'ATL-2026-0001 cleared mid-corridor checkpoint', detail: 'Rotterdam → Los Angeles telemetry nominal (68% complete).', entityId: 'ATL-2026-0001' },
    { id: 'ACT-02', timestamp: '11:52 UTC', category: 'Risk', severity: 'critical', title: 'North Atlantic Storm Front advisory escalated', detail: '4 container consignments flagged for +14h ETA adjustment.', entityId: 'INC-2026-001' },
    { id: 'ACT-03', timestamp: '11:44 UTC', category: 'Warehouse', severity: 'warning', title: 'Singapore Tuas Hub crossed 94% pallet utilization', detail: 'Cross-dock overflow protocol suggested for Bay 08–14.', entityId: 'WH-02' },
    { id: 'ACT-04', timestamp: '11:36 UTC', category: 'Fleet', severity: 'success', title: 'AF-1021 completed turnaround ahead of schedule', detail: 'Cargo manifest verified at Frankfurt Air Cargo apron.', entityId: 'VEH-004' },
    { id: 'ACT-05', timestamp: '11:29 UTC', category: 'Order', severity: 'info', title: 'ORD-2026-0004 advanced to Ready for Dispatch', detail: 'Helios Medical Group cold-chain order staged in Z-DSP.', entityId: 'ORD-2026-0004' },
    { id: 'ACT-06', timestamp: '11:19 UTC', category: 'Shipment', severity: 'warning', title: 'ATL-2026-0003 held at customs inspection gate', detail: 'Harmonized code addendum queued for verification.', entityId: 'ATL-2026-0003' },
    { id: 'ACT-07', timestamp: '11:08 UTC', category: 'Warehouse', severity: 'success', title: 'Rotterdam Europort completed 480 pallet cycle', detail: 'Automated high-bay throughput running at 1,140 units/hr.', entityId: 'WH-01' },
    { id: 'ACT-08', timestamp: '10:55 UTC', category: 'Fleet', severity: 'critical', title: 'Thermal alert cleared on Reefer TR-1042', detail: 'Cooling compressor normalized at -18.1°C.', entityId: 'VEH-007' },
  ];

  // 12. Notifications
  const notifications: NotificationItem[] = [
    {
      id: 'NTF-01',
      title: 'Critical Weather Advisory — North Atlantic',
      message: 'Incident INC-2026-001 impacting 4 active ocean shipments bound for Rotterdam & Savannah.',
      category: 'Disruption',
      severity: 'Critical',
      timestamp: '6m ago',
      read: false,
      linkTo: '/app/risks',
    },
    {
      id: 'NTF-02',
      title: 'Singapore Tuas Hub Near Maximum Capacity',
      message: 'Facility utilization reached 94.2%. Review zone Z-A01 and outbound cross-dock schedule.',
      category: 'Inventory',
      severity: 'High',
      timestamp: '18m ago',
      read: false,
      linkTo: '/app/warehouses',
    },
    {
      id: 'NTF-03',
      title: 'Shipment ATL-2026-0002 Delayed in Corridor',
      message: 'Carrier reported +14h berth delay. Mitigation options ready in Shipment Detail.',
      category: 'Shipment',
      severity: 'High',
      timestamp: '34m ago',
      read: false,
      linkTo: '/app/shipments',
    },
    {
      id: 'NTF-04',
      title: '12 SKUs Below Reorder Threshold',
      message: 'Critical safety-stock alerts triggered across Antwerp, Singapore, and Chicago hubs.',
      category: 'Inventory',
      severity: 'Medium',
      timestamp: '1h ago',
      read: true,
      linkTo: '/app/inventory',
    },
    {
      id: 'NTF-05',
      title: 'Fleet Preventive Maintenance Window',
      message: '4 vehicles scheduled for Q1 diagnostics within the next 7 days.',
      category: 'Fleet',
      severity: 'Low',
      timestamp: '2h ago',
      read: true,
      linkTo: '/app/fleet',
    },
  ];

  return {
    warehouses,
    suppliers,
    purchaseOrders,
    vehicles,
    routes,
    shipments,
    inventory,
    orders,
    incidents,
    analytics,
    activities,
    notifications,
  };
}

export const INITIAL_DATASET: AtlasDataset = generateSeedDataset();
