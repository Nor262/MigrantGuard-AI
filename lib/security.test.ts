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
  );
  assert.equal(selfApprove.valid, false);

  const peerApprove = canApproveLawPack(
    { authorId: 'u-1', reviewer1Id: 'u-2', regressionPassed: true },
    'u-3'
  );
  assert.equal(peerApprove.valid, true);
});

test('FR-SUP-07 checklist, URL safety, distress detection, and scrypt/HMAC work', () => {
  assert.equal(
    isSpecialistChecklistComplete({
      noLegalConclusion: true,
      sourcesCited: true,
      safetyChecked: true,
      noPiiLeak: true,
      plainLanguage: true,
      nextStepClear: false,
    }),
    false
  );
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('https://migrantguard.example/help'), true);
  assert.equal(detectSafetyDistress('Chủ đang giữ hộ chiếu của em'), true);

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
