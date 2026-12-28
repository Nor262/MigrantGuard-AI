'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import {
  calendarNames,
  dateText,
  HOURS,
  langOf,
  MINUTES,
  monthGrid,
  monthText,
  PERIOD_PREFIX,
  PICKER_PLACEHOLDER,
  readPicked,
  shiftMonth,
  timeText,
  type PickerKind,
} from '@migrantguard/app-core';
import { usePortal } from './store';

const CELL =
  'min-h-8 rounded-lg text-[13px] hover:bg-[#EEF2FA] focus-visible:outline-2 focus-visible:outline-[#5B84BF] aria-pressed:bg-[#2B3656] aria-pressed:text-white';
const ARROW = 'grid size-9 place-items-center rounded-lg text-[#5E6B8C] hover:bg-[#EEF2FA]';

/** A text field that can be typed into, with a calendar or clock that opens under it. */
export function PickerInput({
  kind,
  common,
  className,
  value,
  onChange,
}: {
  kind: PickerKind;
  common: Record<string, unknown>;
  className: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const Icon = kind === 'time' ? Clock : CalendarDays;
  const box = useRef<HTMLDivElement>(null);
  // A press anywhere else closes the panel, so only one is ever open.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return (
    <div
      ref={box}
      onKeyDown={(e) => {
        if (!open || (e.key !== 'Escape' && e.key !== 'Enter')) return;
        // Escape closes the panel, not the dialog it sits in.
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
        }
        setOpen(false);
      }}
    >
      <div className="relative">
        <input
          {...common}
          className={`${className} pr-11`}
          type="text"
          autoComplete="off"
          placeholder={PICKER_PLACEHOLDER[kind]}
          value={value}
          onClick={() => setOpen(true)}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          aria-label={kind === 'time' ? 'Chọn giờ' : 'Mở lịch'}
          aria-expanded={open}
          className={`absolute right-1 top-1 ${ARROW}`}
          onClick={() => setOpen(!open)}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      </div>
      {/* In the flow, not floating: a dialog clips anything that overhangs it. */}
      {open && (
        <div className="mt-2 rounded-2xl border border-[#D5DDEC] bg-white p-3 shadow-[0_12px_30px_-14px_rgba(43,54,86,0.35)]">
          {kind === 'time' ? (
            <TimeColumns value={value} onChange={onChange} />
          ) : (
            <Calendar
              kind={kind}
              value={value}
              onPick={(text) => {
                onChange(text);
                setOpen(false);
              }}
            />
          )}
          <div className="mt-2 flex justify-end gap-2 border-t border-[#E2E8F4] pt-2">
            <button
              type="button"
              className="min-h-8 rounded-lg px-3 text-xs font-semibold text-[#5E6B8C] hover:bg-[#EEF2FA]"
              onClick={() => onChange('')}
            >
              Xóa
            </button>
            <button
              type="button"
              className="min-h-8 rounded-lg bg-[#2B3656] px-4 text-xs font-semibold text-white hover:brightness-110"
              onClick={() => setOpen(false)}
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Calendar({
  kind,
  value,
  onPick,
}: {
  kind: PickerKind;
  value: string;
  onPick: (text: string) => void;
}) {
  const names = calendarNames(langOf(usePortal().ctx.db));
  const picked = readPicked(value, new Date());
  const [view, setView] = useState({ year: picked.year, month: picked.month });
  const byDay = kind === 'date';
  const move = (by: number) => setView(shiftMonth(view.year, view.month, byDay ? by : by * 12));
  const monthValue = (month: number) =>
    (kind === 'period' ? PERIOD_PREFIX : '') + monthText(view.year, month);

  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Lịch trước" className={ARROW} onClick={() => move(-1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span className="text-sm font-semibold" aria-live="polite">
          {byDay ? names.title(view.year, view.month) : view.year}
        </span>
        <button type="button" aria-label="Lịch sau" className={ARROW} onClick={() => move(1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      {byDay ? (
        <div className="grid grid-cols-7 gap-1 text-center">
          {names.weekdays.map((day) => (
            <span key={day} className="text-[11px] text-[#5E6B8C]">
              {day}
            </span>
          ))}
          {monthGrid(view.year, view.month).map((day, i) =>
            day === null ? (
              <span key={`pad-${i}`} />
            ) : (
              <button
                key={day}
                type="button"
                className={CELL}
                aria-pressed={value === dateText(view.year, view.month, day)}
                onClick={() => onPick(dateText(view.year, view.month, day))}
              >
                {day}
              </button>
            ),
          )}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-1">
          {names.months.map((name, i) => (
            <button
              key={name}
              type="button"
              className={CELL}
              aria-pressed={value === monthValue(i + 1)}
              onClick={() => onPick(monthValue(i + 1))}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function TimeColumns({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { hour, minute } = readPicked(value, new Date());
  const column = (label: string, list: number[], current: number | null, pick: (n: number) => void) => (
    <div>
      <p className="mb-1 text-center text-[11px] text-[#5E6B8C]">{label}</p>
      <div role="group" aria-label={label} className="grid grid-cols-6 gap-1">
        {list.map((n) => (
          <button key={n} type="button" className={CELL} aria-pressed={current === n} onClick={() => pick(n)}>
            {String(n).padStart(2, '0')}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-2">
      {column('Giờ', HOURS, hour, (h) => onChange(timeText(h, minute ?? 0)))}
      {column('Phút', MINUTES, minute, (m) => onChange(timeText(hour ?? 8, m)))}
    </div>
  );
}
