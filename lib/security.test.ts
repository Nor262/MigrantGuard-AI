import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canApproveLawPack,
  canRoleAccessCasePayload,
  detectSafetyDistress,
  hasEmploymentContextOverlap,
  isSafeUrl,
  isSpecialistChecklistComplete,
  validateOtpCode,
  validateRecoveryPhrase,
  validateSignupInput,
} from './security';
import {
  hashPasswordScrypt,
  signSessionToken,
  verifyPasswordScrypt,
  verifySessionToken,
} from './server-auth';
import { INITIAL_EMPLOYMENT_CONTEXTS } from './seed-data';

test('signup, OTP, and 12-word recovery validators enforce SRS rules', () => {
  assert.equal(
    validateSignupInput({
      contact: 'lan@example.com',
      password: 'short',
      acceptedTerms: true,
    }).valid,
    false
  );
  assert.equal(
    validateSignupInput({
      contact: 'lan@example.com',
      password: 'StrongPassword#2026',
      acceptedTerms: true,
    }).valid,
    true
  );
  assert.equal(validateOtpCode('12345').valid, false);
  assert.equal(validateOtpCode('123456').valid, true);
  assert.equal(validateRecoveryPhrase('mot hai ba').valid, false);
  assert.equal(
    validateRecoveryPhrase('a b c d e f g h i j k l').valid,
    true
  );
});

test('DEC-03 detects overlapping employment contexts in the same country', () => {
  assert.equal(
    hasEmploymentContextOverlap(INITIAL_EMPLOYMENT_CONTEXTS, {
      countryCode: 'TW',
      startDate: '2026-01-01',
      endDate: '2026-06-01',
    }),
    true
  );
  assert.equal(
    hasEmploymentContextOverlap(INITIAL_EMPLOYMENT_CONTEXTS, {
      countryCode: 'KR',
      startDate: '2026-01-01',
      endDate: '2026-06-01',
    }),
    false
  );
});

test('Separation of Duties blocks self-approval and Admin access to worker cases', () => {
  assert.equal(canRoleAccessCasePayload('admin'), false);
  assert.equal(canRoleAccessCasePayload('worker'), true);
  assert.equal(canRoleAccessCasePayload('specialist'), true);

  const selfApprove = canApproveLawPack(
    { authorId: 'u-1', regressionPassed: true },
    'u-1'
