import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCountryLabel,
  isSupportedLang,
  LANGUAGES,
  TRANSLATIONS,
  translate,
  type TranslationKey,
} from '@migrantguard/i18n';

const PLACEHOLDER_REGEX = /\{[a-zA-Z0-9_]+\}/g;

describe('8-language i18n dictionary integrity', () => {
  it('supports all 8 required community languages', () => {
    assert.equal(LANGUAGES.length, 8);
    const codes = LANGUAGES.map((l) => l.code);
    assert.deepEqual(codes, ['vi', 'en', 'id', 'th', 'tl', 'my', 'km', 'ne']);
    for (const c of codes) {
      assert.equal(isSupportedLang(c), true);
    }
    assert.equal(isSupportedLang('xx'), false);
  });

  it('has 100% key coverage, non-empty strings, and matching placeholders across all 8 languages', () => {
    const canonicalKeys = Object.keys(TRANSLATIONS.vi) as TranslationKey[];
    assert.ok(canonicalKeys.length >= 350, `Expected >= 350 keys, got ${canonicalKeys.length}`);

    for (const { code } of LANGUAGES) {
      const dict = TRANSLATIONS[code];
      const dictKeys = Object.keys(dict);
      assert.equal(
        dictKeys.length,
        canonicalKeys.length,
        `Language ${code} key count mismatch (${dictKeys.length} vs ${canonicalKeys.length})`,
      );

      for (const key of canonicalKeys) {
        const val = dict[key];
        assert.equal(typeof val, 'string', `${code}.${key} must be string`);
        assert.ok(val.trim().length > 0, `${code}.${key} must not be empty`);

        const expectedVars = [...new Set(TRANSLATIONS.vi[key].match(PLACEHOLDER_REGEX) ?? [])].sort();
        const actualVars = [...new Set(val.match(PLACEHOLDER_REGEX) ?? [])].sort();
        assert.deepEqual(
          actualVars,
          expectedVars,
          `${code}.${key} placeholder mismatch: expected ${expectedVars.join(',')} got ${actualVars.join(',')}`,
        );
      }
    }
  });

  it('interpolates variables and resolves country labels accurately', () => {
    assert.equal(translate('en', 'unreadCount', { count: 4 }), '4 unread');
    assert.equal(translate('th', 'wKpiVaultItems', { count: 3 }), '3 รายการ');
    assert.equal(translate('my', 'wTwinMonths', { n: 5 }), '5 လ');
    assert.equal(getCountryLabel('TW', 'en'), 'Taiwan');
    assert.equal(getCountryLabel('KR', 'vi'), 'Hàn Quốc');
    assert.equal(getCountryLabel('SA', 'th'), 'ซาอุดีอาระเบีย');
  });
});
