import { create } from 'zustand';
import { INITIAL_DATASET, generateSeedDataset } from '../data/seed';
import type {
  ActivityEvent,
  AnalyticsDay,
  InventoryItem,
  NotificationItem,
  OperationalIncident,
  Order,
  OrderStage,
  PurchaseOrder,
  Shipment,
  ShipmentStatus,
  Supplier,
  TransportRoute,
  Vehicle,
  Warehouse,
} from '../data/types';
import { isValidOrderStageTransition } from '../utils/logisticsLogic';

export type ThemeMode = 'dark' | 'light';

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  organization: string;
  timezone: string;
  units: 'metric' | 'imperial';
  emailAlerts: boolean;
  disruptionSound: boolean;
  compactTables: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface PersistedState {
  theme: ThemeMode;
  isAuthenticated: boolean;
  user: UserProfile;
  shipments: Shipment[];
  inventory: InventoryItem[];
  orders: Order[];
  incidents: OperationalIncident[];
  purchaseOrders: PurchaseOrder[];
  notifications: NotificationItem[];
  cookiePrefs: { essential: boolean; analytics: boolean; preferences: boolean };
}

const STORAGE_KEY = 'atlas-platform-state-v1';

const DEFAULT_USER: UserProfile = {
  name: 'Elena Rostova',
  email: 'elena.rostova@atlas-demo.io',
  role: 'VP, Global Operations',
  organization: 'ATLAS Demonstration Network',
  timezone: 'UTC',
  units: 'metric',
  emailAlerts: true,
  disruptionSound: false,
  compactTables: false,
};

function loadInitialPersisted(): Partial<PersistedState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function getInitialTheme(saved?: ThemeMode): ThemeMode {
  if (saved === 'light' || saved === 'dark') return saved;
  if (typeof window !== 'undefined') {
    const t = window.localStorage.getItem('atlas-theme');
    if (t === 'light' || t === 'dark') return t;
  }
  return 'dark';
}

function applyThemeToDom(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  try {
    window.localStorage.setItem('atlas-theme', theme);
  } catch {
    // ignore storage errors
  }
}

interface AtlasStore {
  theme: ThemeMode;
  isAuthenticated: boolean;
  user: UserProfile;
  shipments: Shipment[];
  vehicles: Vehicle[];
  warehouses: Warehouse[];
  inventory: InventoryItem[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  orders: Order[];
  routes: TransportRoute[];
  incidents: OperationalIncident[];
  analytics: AnalyticsDay[];
  activities: ActivityEvent[];
  notifications: NotificationItem[];
  cookiePrefs: { essential: boolean; analytics: boolean; preferences: boolean };

  // Interactive UI state
  sidebarCollapsed: boolean;
  missionControlMode: boolean;
  commandPaletteOpen: boolean;
  activeShipmentId: string | null;
  activeXRayShipmentId: string | null;
  toasts: ToastItem[];

  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  signInDemo: (email?: string, name?: string) => void;
  signOut: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  updateCookiePrefs: (patch: Partial<PersistedState['cookiePrefs']>) => void;

  setSidebarCollapsed: (v: boolean) => void;
  setMissionControlMode: (v: boolean) => void;
  setCommandPaletteOpen: (v: boolean) => void;
  openShipmentDrawer: (shipmentId: string | null) => void;
  openXRayModal: (shipmentId: string | null) => void;

  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  // CRUD & Operational workflows
  addShipment: (shipment: Shipment) => void;
  updateShipment: (id: string, patch: Partial<Shipment>) => void;
  deleteShipments: (ids: string[]) => void;
  bulkUpdateShipmentStatus: (ids: string[], status: ShipmentStatus) => void;

  adjustInventoryStock: (id: string, delta: number, reason: string) => void;
  moveOrderStage: (orderId: string, nextStage: OrderStage) => boolean;
  acknowledgeIncident: (incidentId: string) => void;
  resolveIncident: (incidentId: string) => void;
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'createdAt'>) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushLivePulseEvent: () => void;
  resetDemoData: () => void;
}

const persisted = loadInitialPersisted();
const initialTheme = getInitialTheme(persisted.theme);
applyThemeToDom(initialTheme);

function persistSlice(state: AtlasStore) {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedState = {
      theme: state.theme,
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      shipments: state.shipments,
      inventory: state.inventory,
      orders: state.orders,
      incidents: state.incidents,
      purchaseOrders: state.purchaseOrders,
      notifications: state.notifications,
      cookiePrefs: state.cookiePrefs,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }
}

export const useAtlasStore = create<AtlasStore>((set, get) => ({
  theme: initialTheme,
  isAuthenticated: persisted.isAuthenticated ?? true,
  user: persisted.user ?? DEFAULT_USER,
  shipments: persisted.shipments ?? INITIAL_DATASET.shipments,
  vehicles: INITIAL_DATASET.vehicles,
  warehouses: INITIAL_DATASET.warehouses,
  inventory: persisted.inventory ?? INITIAL_DATASET.inventory,
  suppliers: INITIAL_DATASET.suppliers,
  purchaseOrders: persisted.purchaseOrders ?? INITIAL_DATASET.purchaseOrders,
  orders: persisted.orders ?? INITIAL_DATASET.orders,
  routes: INITIAL_DATASET.routes,
  incidents: persisted.incidents ?? INITIAL_DATASET.incidents,
  analytics: INITIAL_DATASET.analytics,
  activities: INITIAL_DATASET.activities,
  notifications: persisted.notifications ?? INITIAL_DATASET.notifications,
  cookiePrefs: persisted.cookiePrefs ?? { essential: true, analytics: true, preferences: true },

  sidebarCollapsed: false,
  missionControlMode: false,
  commandPaletteOpen: false,
  activeShipmentId: null,
  activeXRayShipmentId: null,
  toasts: [],

  setTheme: (theme) => {
    applyThemeToDom(theme);
    set({ theme });
    persistSlice(get());
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDom(next);
    set({ theme: next });
    persistSlice(get());
  },

  signInDemo: (email, name) => {
    set((s) => ({
      isAuthenticated: true,
      user: {
        ...s.user,
        email: email?.trim() || s.user.email,
        name: name?.trim() || s.user.name,
      },
    }));
    persistSlice(get());
  },

  signOut: () => {
    set({ isAuthenticated: false, missionControlMode: false });
    persistSlice(get());
  },

  updateUserProfile: (patch) => {
    set((s) => ({ user: { ...s.user, ...patch } }));
    persistSlice(get());
    get().pushToast({ title: 'Preferences saved', description: 'Your workspace settings are persisted locally.', tone: 'success' });
  },

  updateCookiePrefs: (patch) => {
    set((s) => ({ cookiePrefs: { ...s.cookiePrefs, ...patch, essential: true } }));
    persistSlice(get());
  },

  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  setMissionControlMode: (v) => set({ missionControlMode: v }),
  setCommandPaletteOpen: (v) => set({ commandPaletteOpen: v }),
  openShipmentDrawer: (shipmentId) => set({ activeShipmentId: shipmentId }),
  openXRayModal: (shipmentId) => set({ activeXRayShipmentId: shipmentId }),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, 4200);
    }
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  addShipment: (shipment) => {
    set((s) => ({
      shipments: [shipment, ...s.shipments],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
          category: 'Shipment',
          severity: 'success',
          title: `Created shipment ${shipment.id}`,
          detail: `${shipment.origin.code} → ${shipment.destination.code} (${shipment.mode}) via ${shipment.carrier}.`,
          entityId: shipment.id,
        },
        ...s.activities.slice(0, 24),
      ],
    }));
    persistSlice(get());
    get().pushToast({ title: `Shipment ${shipment.id} created`, description: `${shipment.origin.name} → ${shipment.destination.name}`, tone: 'success' });
  },

  updateShipment: (id, patch) => {
    set((s) => ({
      shipments: s.shipments.map((sh) =>
        sh.id === id ? { ...sh, ...patch, updatedAt: new Date().toISOString() } : sh
      ),
    }));
    persistSlice(get());
    get().pushToast({ title: `Updated ${id}`, description: 'Shipment record saved.', tone: 'info' });
  },

  deleteShipments: (ids) => {
    const idSet = new Set(ids);
    set((s) => ({
      shipments: s.shipments.filter((sh) => !idSet.has(sh.id)),
      activeShipmentId: s.activeShipmentId && idSet.has(s.activeShipmentId) ? null : s.activeShipmentId,
    }));
    persistSlice(get());
    get().pushToast({ title: `Removed ${ids.length} shipment${ids.length > 1 ? 's' : ''}`, tone: 'warning' });
  },

  bulkUpdateShipmentStatus: (ids, status) => {
    const idSet = new Set(ids);
    set((s) => ({
      shipments: s.shipments.map((sh) =>
        idSet.has(sh.id)
          ? {
              ...sh,
              status,
              progress: status === 'Delivered' ? 100 : sh.progress,
              updatedAt: new Date().toISOString(),
            }
          : sh
      ),
    }));
    persistSlice(get());
    get().pushToast({ title: `Updated ${ids.length} shipments to ${status}`, tone: 'success' });
  },

  adjustInventoryStock: (id, delta, reason) => {
    set((s) => ({
      inventory: s.inventory.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(0, item.quantity + delta);
        const status: InventoryItem['status'] =
          nextQty < item.reorderPoint * 0.5
            ? 'Critical Low'
            : nextQty <= item.reorderPoint
            ? 'Low Stock'
            : nextQty >= item.maxCapacity * 0.95
            ? 'Overstock'
            : 'In Stock';
        return {
          ...item,
          quantity: nextQty,
          totalValueUsd: nextQty * item.unitCostUsd,
          status,
          lastMovedAt: new Date().toISOString(),
        };
      }),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
          category: 'Warehouse',
          severity: 'info',
          title: `Inventory adjusted (${delta > 0 ? '+' : ''}${delta} units)`,
          detail: reason,
          entityId: id,
        },
        ...s.activities.slice(0, 24),
      ],
    }));
    persistSlice(get());
    get().pushToast({ title: 'Stock level adjusted', description: reason, tone: 'success' });
  },

  moveOrderStage: (orderId, nextStage) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) return false;
    if (!isValidOrderStageTransition(order.stage, nextStage)) {
      get().pushToast({
        title: 'Invalid fulfillment transition',
        description: `Cannot jump directly from ${order.stage} to ${nextStage}.`,
        tone: 'warning',
      });
      return false;
    }
    set((s) => ({
      orders: s.orders.map((o) => (o.id === orderId ? { ...o, stage: nextStage } : o)),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
          category: 'Order',
          severity: 'success',
          title: `${order.orderNumber} moved to ${nextStage}`,
          detail: `${order.customerName} — ${order.destinationCity}`,
          entityId: order.id,
        },
        ...s.activities.slice(0, 24),
      ],
    }));
    persistSlice(get());
    get().pushToast({ title: `${order.orderNumber} → ${nextStage}`, tone: 'success' });
    return true;
  },

  acknowledgeIncident: (incidentId) => {
    set((s) => ({
      incidents: s.incidents.map((inc) => (inc.id === incidentId ? { ...inc, acknowledged: true } : inc)),
    }));
    persistSlice(get());
    get().pushToast({ title: `Incident ${incidentId} acknowledged`, tone: 'info' });
  },

  resolveIncident: (incidentId) => {
    set((s) => ({
      incidents: s.incidents.map((inc) =>
        inc.id === incidentId ? { ...inc, acknowledged: true, resolved: true } : inc
      ),
    }));
    persistSlice(get());
    get().pushToast({ title: `Incident ${incidentId} marked resolved`, tone: 'success' });
  },

  createPurchaseOrder: (po) => {
    const nextId = `PO-2026-${4200 + get().purchaseOrders.length}`;
    const newPo: PurchaseOrder = {
      ...po,
      id: nextId,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    set((s) => ({ purchaseOrders: [newPo, ...s.purchaseOrders] }));
    persistSlice(get());
    get().pushToast({ title: `Purchase Order ${nextId} issued`, description: `${po.supplierName} — ${po.units} units`, tone: 'success' });
  },

  markNotificationRead: (id) => {
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
    persistSlice(get());
  },

  markAllNotificationsRead: () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
    persistSlice(get());
  },

  pushLivePulseEvent: () => {
    const { shipments, warehouses } = get();
    const sh = shipments[Math.floor(Math.random() * Math.min(20, shipments.length))];
    const wh = warehouses[Math.floor(Math.random() * warehouses.length)];
    const nowUtc = new Date().toISOString().slice(11, 16) + ' UTC';
    const sampleEvents: Omit<ActivityEvent, 'id' | 'timestamp'>[] = [
      {
        category: 'Shipment',
        severity: 'info',
        title: `${sh.id} telemetry ping verified`,
        detail: `${sh.mode} corridor ${sh.origin.code} → ${sh.destination.code} at ${sh.progress}% progress.`,
        entityId: sh.id,
      },
      {
        category: 'Warehouse',
        severity: 'success',
        title: `${wh.code} automated sortation batch cleared`,
        detail: `${wh.name} throughput steady at ${wh.throughputPerHour} pallets/hr.`,
        entityId: wh.id,
      },
      {
        category: 'Fleet',
        severity: 'info',
        title: `Vehicle ${sh.vehicleId} fuel & seal check nominal`,
        detail: `Operating within scheduled corridor window toward ${sh.destination.name}.`,
        entityId: sh.vehicleId,
      },
    ];
    const picked = sampleEvents[Math.floor(Math.random() * sampleEvents.length)];
    set((s) => ({
      activities: [
        { ...picked, id: `ACT-${Date.now()}`, timestamp: nowUtc },
        ...s.activities.slice(0, 24),
      ],
    }));
  },

  resetDemoData: () => {
    const fresh = generateSeedDataset();
    set({
      shipments: fresh.shipments,
      vehicles: fresh.vehicles,
      warehouses: fresh.warehouses,
      inventory: fresh.inventory,
      suppliers: fresh.suppliers,
      purchaseOrders: fresh.purchaseOrders,
      orders: fresh.orders,
      routes: fresh.routes,
      incidents: fresh.incidents,
      analytics: fresh.analytics,
      activities: fresh.activities,
      notifications: fresh.notifications,
      user: DEFAULT_USER,
    });
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    get().pushToast({ title: 'Demo dataset restored', description: 'All local edits reset to initial seed state.', tone: 'info' });
  },
}));
