import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authorizeCaseAccess,
  claimPrivilegedAccess,
  resetServerStoreForTests,
  verifyPrivilegedAccess,
} from './server-store';
import { canApproveLawPack } from './security';

test('first-run admin & specialist claim locks once claimed and verifies scrypt', () => {
  const store = resetServerStoreForTests();
  delete process.env.ADMIN_SETUP_CODE;

  // Short passcode rejected
  const shortRes = claimPrivilegedAccess(store, 'admin', 'short');
  assert.equal(shortRes.ok, false);

  // Valid first-run claim succeeds
  const claimRes = claimPrivilegedAccess(store, 'admin', 'AdminGuard#2026');
  assert.equal(claimRes.ok, true);
  assert.equal(claimRes.user?.role, 'admin');

  // Second claim attempt is blocked (atomic one-time bootstrap)
  const secondClaim = claimPrivilegedAccess(store, 'admin', 'AnotherPass#2026');
  assert.equal(secondClaim.ok, false);

  // Verification with correct vs wrong password
  assert.equal(verifyPrivilegedAccess(store, 'admin', 'AdminGuard#2026').ok, true);
  assert.equal(verifyPrivilegedAccess(store, 'admin', 'WrongPassword#1').ok, false);
});

test('authorizeCaseAccess enforces Admin Z0-blindness, cross-worker isolation, and revoked Grant lock', () => {
  const store = resetServerStoreForTests();
  const sampleCase = store.cases[0];

  // Admin is ALWAYS denied access to worker cases
  const adminCheck = authorizeCaseAccess(
    store,
    { id: 'u-admin-huy', role: 'admin' },
    sampleCase
  );
  assert.equal(adminCheck.allowed, false);

  // Owner worker is allowed
  const workerCheck = authorizeCaseAccess(
    store,
    { id: 'u-worker-lan', role: 'worker' },
    sampleCase
  );
  assert.equal(workerCheck.allowed, true);

  // Another worker is strictly denied (prevents cross-user BOLA/IDOR)
  const otherWorkerCheck = authorizeCaseAccess(
    store,
    { id: 'u-worker-other-999', role: 'worker' },
    sampleCase
  );
  assert.equal(otherWorkerCheck.allowed, false);

  // Assigned specialist with active grant is allowed
  const specActive = authorizeCaseAccess(
    store,
    { id: 'u-spec-khoa', role: 'specialist' },
    sampleCase
  );
  assert.equal(specActive.allowed, true);

  // Revoking the grant immediately blocks specialist access
  const linkedGrant = store.grants.find((g) => g.id === sampleCase.grantId)!;
  linkedGrant.status = 'revoked';
  const specRevoked = authorizeCaseAccess(
    store,
    { id: 'u-spec-khoa', role: 'specialist' },
    sampleCase
  );
  assert.equal(specRevoked.allowed, false);
});

test('Separation of Duties blocks Law Pack self-approval and requires passing synthetic regression', () => {
  const store = resetServerStoreForTests();
  const pendingPack = store.lawPacks.find((p) => p.status === 'pending_review')!;

  // Author cannot approve own pack
  const selfCheck = canApproveLawPack(pendingPack, pendingPack.authorId);
  assert.equal(selfCheck.valid, false);

  // Reviewer 1 cannot double-approve
  if (pendingPack.reviewer1Id) {
    const dupCheck = canApproveLawPack(pendingPack, pendingPack.reviewer1Id);
    assert.equal(dupCheck.valid, false);
  }

  // Distinct reviewer with passing regression succeeds
  const validCheck = canApproveLawPack({ ...pendingPack, regressionPassed: true }, 'u-admin-huy');
  assert.equal(validCheck.valid, true);
});

test('authorizeCaseAccess blocks Specialist-to-Specialist IDOR and family-only grants', () => {
  const store = resetServerStoreForTests();
  const sampleCase = store.cases[0];

  // Unassigned case still bound to grant.recipientId = 'u-spec-khoa' must reject another Specialist
  const unassignedCase = { ...sampleCase, assignedSpecialistId: null };
  const otherSpecCheck = authorizeCaseAccess(
    store,
    { id: 'u-spec-other-2', role: 'specialist' },
    unassignedCase
  );
  assert.equal(otherSpecCheck.allowed, false);

  // Intended specialist recipient can still access when grant is active
  const intendedSpecCheck = authorizeCaseAccess(
    store,
    { id: 'u-spec-khoa', role: 'specialist' },
    unassignedCase
  );
  assert.equal(intendedSpecCheck.allowed, true);

  // Family-only grant (gr-02) must NEVER be readable by a Specialist
  const familyGrant = store.grants.find((g) => g.recipientType === 'family');
  assert.ok(familyGrant, 'expected seeded family grant');
  const familyCase = {
    ...sampleCase,
    id: 'case-family-test',
    grantId: familyGrant.id,
    assignedSpecialistId: null,
  };
  const specOnFamilyCheck = authorizeCaseAccess(
    store,
    { id: 'u-spec-khoa', role: 'specialist' },
    familyCase
  );
  assert.equal(specOnFamilyCheck.allowed, false);
});

