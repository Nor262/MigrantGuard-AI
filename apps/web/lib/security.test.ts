import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canRoleAccessCasePayload,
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
    false,
  );
  assert.equal(
    validateSignupInput({
      contact: 'lan@example.com',
      password: 'StrongPassword#2026',
      acceptedTerms: true,
    }).valid,
    true,
  );
  assert.equal(validateOtpCode('12345').valid, false);
  assert.equal(validateOtpCode('123456').valid, true);
  assert.equal(validateRecoveryPhrase('mot hai ba').valid, false);
  assert.equal(validateRecoveryPhrase('a b c d e f g h i j k l').valid, true);
});

test('DEC-03 detects overlapping employment contexts in the same country', () => {
  assert.equal(
    hasEmploymentContextOverlap(INITIAL_EMPLOYMENT_CONTEXTS, {
      countryCode: 'TW',
      startDate: '2026-01-01',
      endDate: '2026-06-01',
    }),
    true,
  );
  assert.equal(
    hasEmploymentContextOverlap(INITIAL_EMPLOYMENT_CONTEXTS, {
      countryCode: 'KR',
      startDate: '2026-01-01',
      endDate: '2026-06-01',
    }),
    false,
  );
});

test('Separation of Duties blocks Admin access to worker cases', () => {
  assert.equal(canRoleAccessCasePayload('admin'), false);
  assert.equal(canRoleAccessCasePayload('worker'), true);
  assert.equal(canRoleAccessCasePayload('specialist'), true);
});

test('FR-SUP-07 checklist, URL safety, and scrypt/HMAC work', () => {
  assert.equal(
    isSpecialistChecklistComplete({
      noLegalConclusion: true,
      sourcesCited: true,
      safetyChecked: true,
      noPiiLeak: true,
      plainLanguage: true,
      nextStepClear: false,
    }),
    false,
  );
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('https://migrantguard.example/help'), true);

  const hash = hashPasswordScrypt('MySecretPass#2026');
  assert.equal(verifyPasswordScrypt('MySecretPass#2026', hash), true);
  assert.equal(verifyPasswordScrypt('wrong', hash), false);

  const token = signSessionToken({
    sub: 'u-1',
    role: 'admin',
    displayName: 'Huy',
    contact: 'quan.tri@demo.vn',
  });
  const verified = verifySessionToken(token);
  assert.equal(verified?.role, 'admin');
  assert.equal(verifySessionToken(`${token}tampered`), null);
});
