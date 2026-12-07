import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_DATASET } from '../data/seed';
import {
  computeRouteOptions,
  getTimeMachinePosition,
  isValidOrderStageTransition,
  queryAtlasIntelligence,
  resolveSupplyChainXRay,
  serializeToCsv,
} from './logisticsLogic';

test('deterministic seeded dataset meets volume and cross-reference requirements', () => {
  assert.equal(INITIAL_DATASET.shipments.length, 250);
  assert.equal(INITIAL_DATASET.vehicles.length, 80);
  assert.equal(INITIAL_DATASET.warehouses.length, 12);
  assert.equal(INITIAL_DATASET.inventory.length, 500);
  assert.equal(INITIAL_DATASET.suppliers.length, 40);
  assert.equal(INITIAL_DATASET.orders.length, 150);
  assert.equal(INITIAL_DATASET.routes.length, 30);
  assert.equal(INITIAL_DATASET.incidents.length, 25);
  assert.equal(INITIAL_DATASET.analytics.length, 90);

  const first = INITIAL_DATASET.shipments[0];
  assert.equal(first.id, 'ATL-2026-0001');
  assert.ok(INITIAL_DATASET.warehouses.some((w) => w.id === first.warehouseId));
  assert.ok(INITIAL_DATASET.vehicles.some((v) => v.id === first.vehicleId));
  assert.ok(INITIAL_DATASET.suppliers.some((s) => s.id === first.supplierId));
});

test('Operational Time Machine interpolates historical positions deterministically', () => {
  const active = INITIAL_DATASET.shipments.find((s) => s.status === 'In Transit' && s.progress > 30)!;
  const live = getTimeMachinePosition(active, 0);
  const past = getTimeMachinePosition(active, -24);

  assert.equal(live.progress, active.progress);
  assert.ok(past.progress < live.progress, 'progress 24h ago must be strictly lower than live progress');
  assert.ok(past.progress >= 0 && past.progress <= 100);
});

test('Route Optimizer produces three ordered deterministic strategies with valid metrics', () => {
  const origin = INITIAL_DATASET.warehouses[0];
  const dest = INITIAL_DATASET.warehouses[2];
  const options = computeRouteOptions({
    origin: { ...origin.coords, name: origin.name, code: origin.code, region: origin.region },
    destination: { ...dest.coords, name: dest.name, code: dest.code, region: dest.region },
    stops: [],
    cargoTons: 12,
    vehicleClass: 'Intermodal Rail',
  });

  assert.equal(options.length, 3);
  assert.ok(options[0].estimatedHours < options[2].estimatedHours, 'fastest route should have shorter duration');
  assert.ok(options[2].co2Kg < options[0].co2Kg, 'eco route should emit less CO2');
  assert.ok(options[2].costUsd < options[0].costUsd, 'eco route should cost less than express');
});

test('Supply Chain X-Ray resolves full upstream and downstream chain for a shipment', () => {
  const xray = resolveSupplyChainXRay('ATL-2026-0001', INITIAL_DATASET);
  assert.ok(xray);
  assert.equal(xray.shipment.id, 'ATL-2026-0001');
  assert.ok(xray.supplier, 'should resolve upstream supplier');
  assert.ok(xray.vehicle, 'should resolve assigned fleet vehicle');
  assert.ok(xray.warehouse, 'should resolve destination warehouse');
});

test('Kanban order stage transition validator permits adjacent moves and blocks invalid leaps', () => {
  assert.equal(isValidOrderStageTransition('Received', 'Picking'), true);
  assert.equal(isValidOrderStageTransition('Picking', 'Received'), true);
  assert.equal(isValidOrderStageTransition('Received', 'Delivered'), false);
  assert.equal(isValidOrderStageTransition('Delivered', 'Received'), false);
  assert.equal(isValidOrderStageTransition('Packing', 'Packing'), false);
});

test('CSV serializer escapes commas, quotes, and newlines safely', () => {
  const csv = serializeToCsv(['ID', 'Notes'], [['ATL-1', 'Delayed, "Gale" warning']]);
  assert.equal(csv, 'ID,Notes\nATL-1,"Delayed, ""Gale"" warning"');
});

test('ATLAS Intelligence returns local dataset-grounded answers for core prompts', () => {
  const delayRes = queryAtlasIntelligence('Which shipments are at risk of delay?', INITIAL_DATASET);
  assert.ok(delayRes.bullets.length > 0);
  assert.ok(delayRes.summary.includes('Delayed or Exception'));

  const whRes = queryAtlasIntelligence('Which warehouse is nearing maximum capacity?', INITIAL_DATASET);
  assert.ok(whRes.summary.includes('Singapore Tuas Hub'));

  const railRes = queryAtlasIntelligence('Compare road and rail transportation costs.', INITIAL_DATASET);
  assert.ok(railRes.summary.includes('Rail averages'));
});
