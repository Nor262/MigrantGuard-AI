import { describe, expect, it } from 'vitest';
import { compareCells, csvValues, parseCsv, toCsv } from './table.js';

describe('tables', () => {
  it('orders dates and grouped numbers by value', () => {
    expect(['05/12/2026', '20/11/2026'].sort(compareCells)).toEqual(['20/11/2026', '05/12/2026']);
    expect(['1.045', '210', '9'].sort(compareCells)).toEqual(['9', '210', '1.045']);
  });
  it('keeps commas and quotes, and blocks spreadsheet formulas', () => {
    expect(parseCsv(toCsv([['a,b', 'nói "ừ"', '=1+1']]))).toEqual([['a,b', 'nói "ừ"', "'=1+1"]]);
  });
  it('matches columns to fields by label', () => {
    const fields = [{ key: 'amount', label: 'Số tiền' }];
    expect(csvValues('STT,Số tiền\n1,45\n', fields)).toEqual([{ amount: '45' }]);
    expect(csvValues('lạ\n45', fields)).toEqual([]);
  });
});
