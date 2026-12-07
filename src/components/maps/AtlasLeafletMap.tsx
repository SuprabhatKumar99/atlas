import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Maximize2, Minimize2, Plus, Minus, RotateCcw } from 'lucide-react';
import { WORLD_CONTINENTS_GEOJSON } from '../../data/worldGeo';
import type { OperationalIncident, Shipment, TransportMode, Warehouse } from '../../data/types';
import { getTimeMachinePosition } from '../../utils/logisticsLogic';
import { useAtlasStore } from '../../store/useAtlasStore';

export interface RouteOverlay {
  id: string;
  label: string;
  waypoints: [number, number][];
  color: string;
  dashed?: boolean;
  weight?: number;
}

interface AtlasLeafletMapProps {
  shipments?: Shipment[];
  warehouses?: Warehouse[];
  incidents?: OperationalIncident[];
  routeOverlays?: RouteOverlay[];
  selectedShipmentId?: string | null;
  onSelectShipment?: (id: string) => void;
  onSelectWarehouse?: (id: string) => void;
  onSelectIncident?: (id: string) => void;
  modeFilter?: TransportMode | 'All';
  hoursOffset?: number;
  heightClass?: string;
  center?: [number, number];
  zoom?: number;
  showFullscreenButton?: boolean;
  ariaLabel?: string;
}

const MODE_COLORS: Record<TransportMode, string> = {
  Ocean: '#4D91FF',
  Air: '#35E5C3',
  Road: '#F5B942',
  Rail: '#A78BFA',
};

export function AtlasLeafletMap({
  shipments = [],
  warehouses = [],
  incidents = [],
  routeOverlays = [],
  selectedShipmentId,
  onSelectShipment,
  onSelectWarehouse,
  onSelectIncident,
  modeFilter = 'All',
  hoursOffset = 0,
  heightClass = 'h-[420px]',
  center = [24, 14],
  zoom = 2,
  showFullscreenButton = true,
  ariaLabel = 'Interactive global logistics map',
}: AtlasLeafletMapProps) {
  const theme = useAtlasStore((s) => s.theme);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.LayerGroup | null>(null);
  const dynamicLayerRef = useRef<L.LayerGroup | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      minZoom: 1.5,
      maxZoom: 7,
      zoomControl: false,
      attributionControl: false,
      worldCopyJump: false,
      maxBounds: [
        [-75, -185],
        [85, 190],
      ],
      preferCanvas: false,
    });

    baseLayerRef.current = L.layerGroup().addTo(map);
    dynamicLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      baseLayerRef.current = null;
      dynamicLayerRef.current = null;
    };
  }, []);

  // Re-invalidate map size when expanded toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);
    return () => window.clearTimeout(t);
  }, [isExpanded]);

  // Draw crisp theme-aware GeoJSON landmasses + coordinate graticule
  useEffect(() => {
    const layer = baseLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const landFill = theme === 'dark' ? '#131F2E' : '#D5E0EC';
    const landStroke = theme === 'dark' ? '#25384F' : '#B1C2D4';
    const gridColor = theme === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(16,24,40,0.07)';

    // Latitude / Longitude graticule lines for geospatial mission-control precision
    for (let lat = -60; lat <= 75; lat += 30) {
      L.polyline(
        [
          [lat, -180],
          [lat, 180],
        ],
        { color: gridColor, weight: 1, interactive: false }
      ).addTo(layer);
    }
    for (let lng = -150; lng <= 180; lng += 30) {
      L.polyline(
        [
          [-70, lng],
          [82, lng],
        ],
        { color: gridColor, weight: 1, interactive: false }
      ).addTo(layer);
    }

    L.geoJSON(WORLD_CONTINENTS_GEOJSON, {
      style: {
        fillColor: landFill,
        fillOpacity: 1,
        color: landStroke,
        weight: 1,
      },
      interactive: false,
    }).addTo(layer);
  }, [theme]);

  // Render dynamic routes, hubs, shipments, and risk incidents
  useEffect(() => {
    const layer = dynamicLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const filteredShipments = shipments.filter((s) => modeFilter === 'All' || s.mode === modeFilter);
    // Keep routes crisp by rendering up to 32 distinct route lines + always the selected shipment
    const renderedRouteKeys = new Set<string>();

    filteredShipments.slice(0, 48).forEach((s) => {
      const isSelected = s.id === selectedShipmentId;
      const routeKey = `${s.origin.code}-${s.destination.code}-${s.mode}`;
      if (!renderedRouteKeys.has(routeKey) || isSelected) {
        renderedRouteKeys.add(routeKey);
        const color =
          s.status === 'Delayed' || s.status === 'Exception'
            ? '#EF5350'
            : MODE_COLORS[s.mode];
        L.polyline(s.waypoints, {
          color,
          weight: isSelected ? 2.8 : 1.35,
          opacity: isSelected ? 0.95 : 0.42,
          dashArray: s.mode === 'Air' ? '4 6' : isSelected ? '6 4' : undefined,
          className: isSelected ? 'animate-route-dash' : undefined,
        }).addTo(layer);
      }
    });

    // Custom route overlays (e.g., Route Optimizer comparison lanes)
    routeOverlays.forEach((ro) => {
      L.polyline(ro.waypoints, {
        color: ro.color,
        weight: ro.weight ?? 2.6,
        opacity: 0.9,
        dashArray: ro.dashed ? '6 6' : undefined,
      })
        .bindTooltip(ro.label, { sticky: true })
        .addTo(layer);
    });

    // Warehouse & port hubs
    warehouses.forEach((wh) => {
      const fill = wh.utilizationPct >= 90 ? '#EF5350' : wh.utilizationPct >= 82 ? '#F5B942' : '#4D91FF';
      const marker = L.circleMarker([wh.coords.lat, wh.coords.lng], {
        radius: 5.5,
        fillColor: fill,
        fillOpacity: 0.9,
        color: theme === 'dark' ? '#080D14' : '#FFFFFF',
        weight: 1.5,
      });
      marker.bindTooltip(
        `<div class="font-mono text-[11px]"><strong>${wh.code}</strong> · ${wh.name}</div><div class="text-[11px] opacity-80">Utilization: ${wh.utilizationPct}% · ${wh.inboundToday} in / ${wh.outboundToday} out</div>`,
        { direction: 'top', offset: [0, -6] }
      );
      if (onSelectWarehouse) {
        marker.on('click', () => onSelectWarehouse(wh.id));
      }
      marker.addTo(layer);
    });

    // Active shipment markers (interpolated by Operational Time Machine offset)
    filteredShipments.slice(0, 65).forEach((s) => {
      const pos = hoursOffset === 0 ? { lat: s.currentCoords.lat, lng: s.currentCoords.lng, progress: s.progress } : getTimeMachinePosition(s, hoursOffset);
      const isSelected = s.id === selectedShipmentId;
      const isAlert = s.status === 'Delayed' || s.status === 'Exception';
      const color = isAlert ? '#EF5350' : MODE_COLORS[s.mode];

      const marker = L.circleMarker([pos.lat, pos.lng], {
        radius: isSelected ? 7.5 : isAlert ? 5.2 : 4,
        fillColor: color,
        fillOpacity: isSelected ? 1 : 0.92,
        color: isSelected ? '#FFFFFF' : theme === 'dark' ? '#080D14' : '#FFFFFF',
        weight: isSelected ? 2.2 : 1.2,
      });

      marker.bindTooltip(
        `<div class="font-mono text-[11px]"><strong>${s.id}</strong> · ${s.mode}</div>
         <div class="text-[11px]">${s.origin.code} → ${s.destination.code} (${pos.progress}%)</div>
         <div class="text-[11px] opacity-80">${s.status} · ${s.carrier}</div>`,
        { direction: 'top', offset: [0, -6] }
      );

      if (onSelectShipment) {
        marker.on('click', () => onSelectShipment(s.id));
      }
      marker.addTo(layer);
    });

    // Operational disruption risk markers
    incidents
      .filter((inc) => !inc.resolved)
      .forEach((inc) => {
        const sevColor =
          inc.severity === 'Critical'
            ? '#EF5350'
            : inc.severity === 'High'
            ? '#F5B942'
            : '#4D91FF';
        const marker = L.circleMarker([inc.coords.lat, inc.coords.lng], {
          radius: inc.severity === 'Critical' ? 10 : 7.5,
          fillColor: sevColor,
          fillOpacity: 0.24,
          color: sevColor,
          weight: 1.8,
        });
        marker.bindTooltip(
          `<div class="font-mono text-[11px]"><strong>${inc.id}</strong> · ${inc.severity}</div>
           <div class="text-[11px]">${inc.title}</div>
           <div class="text-[11px] opacity-80">${inc.location} · +${inc.estimatedDelayHours}h est. delay</div>`,
          { direction: 'top', offset: [0, -6] }
        );
        if (onSelectIncident) {
          marker.on('click', () => onSelectIncident(inc.id));
        }
        marker.addTo(layer);
      });

    // Focus map gently if a specific shipment is selected
    if (selectedShipmentId && mapRef.current) {
      const target = filteredShipments.find((s) => s.id === selectedShipmentId);
      if (target) {
        const pos = getTimeMachinePosition(target, hoursOffset);
        mapRef.current.panTo([pos.lat, pos.lng], { animate: true, duration: 0.5 });
      }
    }
  }, [
    shipments,
    warehouses,
    incidents,
    routeOverlays,
    selectedShipmentId,
    modeFilter,
    hoursOffset,
    theme,
    onSelectShipment,
    onSelectWarehouse,
    onSelectIncident,
  ]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleReset = () => mapRef.current?.setView(center, zoom, { animate: true });

  return (
    <div
      className={`${
        isExpanded
          ? 'fixed inset-4 z-[80] h-auto shadow-2xl'
          : `relative ${heightClass}`
      } w-full rounded-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--map-ocean)]`}
      role="region"
      aria-label={ariaLabel}
      data-testid="atlas-leaflet-map"
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Crisp map controls */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in map"
          className="w-8 h-8 flex items-center justify-center rounded bg-[var(--bg-elevated)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out map"
          className="w-8 h-8 flex items-center justify-center rounded bg-[var(--bg-elevated)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset map view"
          className="w-8 h-8 flex items-center justify-center rounded bg-[var(--bg-elevated)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        {showFullscreenButton && (
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            aria-label={isExpanded ? 'Exit fullscreen map' : 'Expand map fullscreen'}
            className="w-8 h-8 flex items-center justify-center rounded bg-[var(--bg-elevated)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Subtle geospatial legend */}
      <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 rounded bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#4D91FF]" />
          Ocean
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#35E5C3]" />
          Air
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F5B942]" />
          Road
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#A78BFA]" />
          Rail
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#EF5350]" />
          Delayed / Alert
        </span>
      </div>
    </div>
  );
}
