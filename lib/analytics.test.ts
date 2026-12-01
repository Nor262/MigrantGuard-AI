import assert from 'node:assert/strict';
import test from 'node:test';
import { getAiTelemetrySummary } from '@/lib/ai/telemetry';
import {
  buildAdminNotifications,
  buildSpecialistNotifications,
  buildWorkerNotifications,
  computeAdminAnalytics,
  computeSpecialistAnalytics,
  createEmptyWorkerWorkspace,
  createSeededWorkerWorkspace,
  getOrCreateWorkerWorkspace,
  getServerStore,
} from '@/lib/server-store';

test('new worker accounts start completely empty with zero mock records', () => {
  const store = getServerStore();
  const brandNewId = `u-test-empty-${Date.now()}`;
  const ws = getOrCreateWorkerWorkspace(store, brandNewId, { seedIfMissing: false });
  assert.equal(ws.contract, null);
  assert.equal(ws.payslip, null);
  assert.equal(ws.workLogs.length, 0);
  assert.equal(ws.evidenceChain.length, 0);
  assert.equal(ws.costLedger.length, 0);
  assert.equal(ws.contexts.length, 0);

  const emptyDirect = createEmptyWorkerWorkspace('u-direct');
  assert.equal(emptyDirect.contract, null);

  const seeded = createSeededWorkerWorkspace('u-seeded');
  assert.ok(seeded.contract !== null);
  assert.ok(seeded.workLogs.length > 0);
  assert.ok(seeded.evidenceChain.length > 0);

  // Clean up test workspace from store
  store.workerWorkspaces.delete(brandNewId);
});

test('computeAdminAnalytics returns live non-NaN series, sparklines, and balanced donut percentages', () => {
  const store = getServerStore();
  const telemetry = getAiTelemetrySummary();
  const analytics = computeAdminAnalytics(store, telemetry);

  assert.ok(Number.isFinite(analytics.activeUsersCount));
  assert.ok(analytics.usage14d.length === 14);
  for (const pt of analytics.usage14d) {
    assert.ok(Number.isFinite(pt.primary) && pt.primary >= 0);
    assert.ok(Number.isFinite(pt.secondary) && pt.secondary >= 0);
  }
  const donutSum =
    analytics.systemStatus.goodPct +
    analytics.systemStatus.watchPct +
    analytics.systemStatus.issuePct;
  assert.equal(donutSum, 100);
  assert.ok(analytics.serviceHealth.length >= 3);
  assert.ok(analytics.sparklines.activeUsers.length >= 2);
  assert.ok(analytics.latestLawPackVersion.length > 0);

  const adminNotifs = buildAdminNotifications(store);
  assert.ok(Array.isArray(adminNotifs));
});

test('computeSpecialistAnalytics and live notifications derive cleanly from authorized cases', () => {
  const store = getServerStore();
  const analytics = computeSpecialistAnalytics(store, store.cases, 1);

  assert.ok(analytics.workloadTrend.length === 7);
  assert.ok(Number.isFinite(analytics.avgSlaRemainingHours));
  assert.ok(analytics.sparklines.active.length >= 2);

  const specNotifs = buildSpecialistNotifications(store.cases, 1);
  assert.ok(Array.isArray(specNotifs));

  const emptyWs = createEmptyWorkerWorkspace('u-empty');
  const emptyNotifs = buildWorkerNotifications(store, emptyWs, []);
  assert.ok(Array.isArray(emptyNotifs));
});
