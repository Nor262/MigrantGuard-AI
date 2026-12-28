'use client';

// A table as drawn: its tools above it, a tinted header, sortable columns, icon actions.
import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Download,
  Layers,
  Pencil,
  RotateCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  compareCells,
  csvValues,
  langOf,
  queryRows,
  submitAction,
  toCsv,
  tr,
  type Action,
  type Block,
  type Outcome,
} from '@migrantguard/app-core';
import { ActionButton } from './actions';
import { NoMatch, Pager, useQuery } from './collections';
import { EmptyState, kindOf } from './states';
import { usePortal } from './store';
import { BUTTON, BUTTON_BASE, Card, Chip } from './ui';

type Table = Extract<Block, { type: 'table' }>;
const TOOL = `${BUTTON_BASE} ${BUTTON.secondary} h-10 px-3`;

function icons(action: Action) {
  if (action.id.startsWith('edit-')) return <Pencil size={15} aria-hidden="true" />;
  if (action.id.startsWith('remove-')) return <Trash2 size={15} aria-hidden="true" />;
  return undefined;
}

export function TableView({ block, onOutcome }: { block: Table; onOutcome: (outcome: Outcome) => void }) {
  const { ctx, notify, refresh } = usePortal();
  const lang = langOf(ctx.db);
  const query = useQuery();
  const [sort, setSort] = useState<{ key: string; down: boolean }>();
  const [filtering, setFiltering] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const ordered = sort
    ? [...block.rows].sort(
        (a, b) => compareCells(a.cells[sort.key] ?? '', b.cells[sort.key] ?? '') * (sort.down ? -1 : 1),
      )
    : block.rows;
  const result = queryRows(ordered, (r) => Object.values(r.cells).join(' '), {
    text: query.text,
    filter: query.filter,
    page: query.page,
    groupOf: (r) => r.group,
  });
  const hasActions = block.rows.some((r) => r.actions?.length);
  // Columns that hold only figures line up on the right.
  const figures = new Set(
    block.columns
      .filter(
        (c) =>
          block.rows.length && block.rows.every((r) => /^-?[\d.,]+( [A-Z]{3})?$/.test(r.cells[c.key] ?? '')),
      )
      .map((c) => c.key),
  );
  const add = block.actions?.find((a) => a.id.startsWith('add-'));
  // A file cannot carry a file: forms that upload one are filled in by hand.
  const importable = add?.fields?.every((f) => f.type !== 'file') ? add : undefined;

  const exportCsv = () => {
    const rows = [
      block.columns.map((c) => c.label),
      ...ordered.map((r) => block.columns.map((c) => r.cells[c.key] ?? '')),
    ];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['﻿' + toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    link.download = `${block.id}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  /** Every line goes through the add form's own checks; a bad line is counted, not saved. */
  const importCsv = async (chosen: File) => {
    const lines = csvValues(await chosen.text(), importable!.fields!);
    const saved = lines.filter((values) => !submitAction(importable!, values).errors).length;
    notify(
      lines.length
        ? `${tr(lang, 'Đã nhập')} ${saved}/${lines.length}`
        : tr(lang, 'Tệp không có cột nào khớp.'),
    );
  };

  return (
    <Card title={block.title}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {block.actions?.map((a) => (
          <ActionButton key={a.id} action={a} onOutcome={onOutcome} plus={a === add} />
        ))}
        {importable && (
          <>
            <button type="button" className={TOOL} onClick={() => file.current?.click()}>
              <Upload size={14} aria-hidden="true" />
              {tr(lang, 'Nhập')}
            </button>
            <input
              ref={file}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                e.target.value = '';
                if (chosen) void importCsv(chosen);
              }}
            />
          </>
        )}
        <button type="button" className={TOOL} onClick={exportCsv} disabled={!block.rows.length}>
          <Download size={14} aria-hidden="true" />
          {tr(lang, 'Xuất')}
        </button>
        <label className="relative min-w-44 flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E6B8C]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={`${tr(lang, 'Tìm trong')} ${block.title}`}
            placeholder={tr(lang, 'Tìm…')}
            value={query.text}
            onChange={(e) => query.setText(e.target.value)}
            className="mg-field mg-text-body h-10 w-full rounded-xl border border-[#D5DDEC] pl-9 pr-3"
          />
        </label>
        {block.filters && block.filters.length > 1 && (
          <button
            type="button"
            className={TOOL}
            aria-expanded={filtering}
            onClick={() => setFiltering(!filtering)}
          >
            <Layers size={14} aria-hidden="true" />
            {tr(lang, 'Bộ lọc')}
          </button>
        )}
        <button type="button" className={TOOL} onClick={() => void refresh()}>
          <RotateCw size={14} aria-hidden="true" />
          {tr(lang, 'Tải lại')}
        </button>
        <span className={`${TOOL} pointer-events-none`}>
          {tr(lang, 'Tổng số')}: <b className="mg-text-label tabular-nums text-[#2F5A94]">{result.total}</b>
        </span>
      </div>
      {filtering && (
        <div className="mb-3 flex flex-wrap gap-2">
          {block.filters?.map((option, i) => {
            const on = query.filter === option || (query.filter === undefined && i === 0);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={on}
                onClick={() => query.setFilter(option)}
                className={`mg-text-badge min-h-8 rounded-full px-3 ${on ? 'bg-[#2B3656] text-white' : 'bg-[#EEF1F7] text-[#5E6B8C]'}`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}
      <div className="relative overflow-x-auto rounded-2xl border border-[#E2E8F4] max-sm:border-0">
        <table className="mg-text-table-cell w-full border-collapse max-sm:block">
          <thead className="bg-[#E8EDF6] max-sm:sr-only">
            <tr className="mg-text-table-head text-left text-[#46567F]">
              <th className="w-14 px-4 py-3">TT</th>
              {block.columns.map((c) => {
                const active = sort?.key === c.key;
                const Arrow = !active ? ArrowLeftRight : sort.down ? ArrowDown : ArrowUp;
                return (
                  <th
                    key={c.key}
                    aria-sort={active ? (sort.down ? 'descending' : 'ascending') : undefined}
                    className={`px-3 py-3 ${figures.has(c.key) ? 'text-right' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSort({ key: c.key, down: active ? !sort.down : false })}
                      className={`inline-flex items-center gap-1.5 ${active ? 'text-[#2F5A94]' : ''}`}
                    >
                      {c.label}
                      <Arrow size={12} className={active ? '' : 'opacity-50'} aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
              {hasActions && <th className="px-3 py-3 text-center">{tr(lang, 'Thao tác')}</th>}
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {result.total === 0 && (
              <tr className="border-t border-[#E2E8F4] max-sm:block">
                <td colSpan={block.columns.length + (hasActions ? 2 : 1)} className="max-sm:block">
                  {block.rows.length ? (
                    <NoMatch reset={query.reset} />
                  ) : (
                    <EmptyState kind={kindOf(block.id, 'table')} title="Chưa có bản ghi nào" />
                  )}
                </td>
              </tr>
            )}
            {result.rows.map((row, n) => (
              <tr
                key={row.id}
                className="mg-row border-t border-[#E2E8F4] align-middle max-sm:block max-sm:py-2"
              >
                <td className="px-4 py-3 text-[#6B7794] max-sm:hidden">{(result.page - 1) * 8 + n + 1}</td>
                {block.columns.map((c, i) => {
                  const value = row.cells[c.key] ?? '';
                  const tone = c.chips?.[value];
                  return (
                    <td
                      key={c.key}
                      data-label={c.label}
                      className={`px-3 py-3 ${i === 1 ? 'font-semibold' : ''} ${figures.has(c.key) ? 'text-right font-bold tabular-nums' : ''} max-sm:flex max-sm:justify-between max-sm:gap-4 max-sm:px-0 max-sm:py-1 max-sm:text-right max-sm:before:content-[attr(data-label)] max-sm:before:text-left max-sm:before:text-[0.6875rem] max-sm:before:font-medium max-sm:before:text-[#5E6B8C]`}
                    >
                      {tone ? <Chip tone={tone}>● {value}</Chip> : value}
                    </td>
                  );
                })}
                {hasActions && (
                  <td className="px-3 py-2 max-sm:block max-sm:px-0">
                    <div className="flex justify-center gap-1.5 max-sm:justify-end">
                      {row.actions?.map((a) => (
                        <ActionButton key={a.id} action={a} onOutcome={onOutcome} compact icon={icons(a)} />
                      ))}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager result={result} query={query} />
      {block.note && <p className="mg-text-helper mt-3 text-[#5E6B8C]">{block.note}</p>}
    </Card>
  );
}
