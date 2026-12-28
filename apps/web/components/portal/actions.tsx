'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  isServerAccount,
  langOf,
  submitAction,
  tr,
  type Action,
  type Field,
  type Outcome,
  type Values,
} from '@migrantguard/app-core';
import { Modal } from '@/components/ui/Modal';
import { uploadFile } from '@/lib/client/files';
import { PickerInput } from './Picker';
import { usePortal } from './store';
import { BUTTON, BUTTON_BASE } from './ui';

const CHIP =
  'mg-text-button inline-flex items-center gap-1.5 min-h-9 rounded-full border bg-white pl-2.5 pr-3.5 whitespace-nowrap hover:bg-[#F1F5FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BA9]';

const INPUT =
  'mg-field mg-text-body w-full min-h-11 rounded-xl border border-[#D5DDEC] bg-white px-3 focus-visible:outline-2 focus-visible:outline-[#5B84BF] aria-invalid:border-[#B03A55]';

/** Puts what was read from a file into the fields this form has, and says how many it filled. */
export function applyRead(fields: Field[], read: Values, change: (values: Values) => void): number {
  const keys = new Set(fields.map((f) => f.key));
  const found = Object.entries(read).filter(([key]) => keys.has(key));
  change({ ...Object.fromEntries(found), ...(read.fileId ? { fileId: read.fileId } : {}) });
  return found.length;
}

/** A signed-in account's file is uploaded at once; a trial account only keeps the name. */
function FileField({
  common,
  onChange,
  onRead,
}: {
  common: Record<string, unknown>;
  onChange: (value: Values[string]) => void;
  onRead?: (read: Values) => number;
}) {
  const server = isServerAccount(usePortal().ctx.db);
  const [status, setStatus] = useState('');
  return (
    <>
      <input
        {...common}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className={`${INPUT} py-1.5 !text-[13px] file:mr-3 file:h-8 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#EEF2FA] file:px-3 file:text-xs file:font-semibold file:text-[#2B3656]`}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!server || !file) return onChange(file?.name ?? '');
          onChange('');
          setStatus('Đang tải lên và đọc tệp…');
          try {
            const { id, fields } = await uploadFile(file);
            onChange(file.name);
            const filled = onRead?.({ ...fields, fileId: id }) ?? 0;
            setStatus(
              filled
                ? `Đã tải lên. Đã điền ${filled} ô từ tệp, hãy kiểm tra lại.`
                : 'Đã tải lên. Chỉ bạn xem được tệp này.',
            );
          } catch (error) {
            setStatus(error instanceof Error ? error.message : 'Không tải được tệp lên.');
          }
        }}
      />
      <p role="status" className="mg-text-helper text-[#5E6B8C]">
        {status || (server ? 'Ảnh hoặc PDF, tối đa 4 MB.' : 'Tài khoản dùng thử chỉ lưu tên tệp.')}
      </p>
    </>
  );
}

export function FieldInput({
  field,
  value,
  error,
  onChange,
  onRead,
  idPrefix,
}: {
  field: Field;
  value: Values[string] | undefined;
  error?: string;
  onChange: (value: Values[string]) => void;
  onRead?: (read: Values) => number;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${field.key}`;
  const common = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  };
  const text = value === null || value === undefined ? '' : String(value);
  return (
    <div className="space-y-1 min-w-0">
      {field.type === 'bool' ? (
        <label className="mg-text-body flex items-start gap-3 py-1">
          <input
            {...common}
            type="checkbox"
            className="mt-0.5 size-4 accent-[#2B3656]"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span>{field.label}</span>
        </label>
      ) : (
        <>
          <label htmlFor={id} className="mg-text-label block text-[#5E6B8C]">
            {field.label}
            {field.required && ' *'}
          </label>
          {field.type === 'select' ? (
            <select
              {...common}
              className={`mg-select ${INPUT}`}
              value={text}
              onChange={(e) => onChange(e.target.value)}
            >
              <option value="">Chọn…</option>
              {field.options?.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              {...common}
              className={`${INPUT} py-2 min-h-24`}
              value={text}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : field.type === 'file' ? (
            <FileField common={common} onChange={onChange} onRead={onRead} />
          ) : field.type === 'date' ||
            field.type === 'month' ||
            field.type === 'period' ||
            field.type === 'time' ? (
            <PickerInput
              kind={field.type}
              common={common}
              className={INPUT}
              value={text}
              onChange={onChange}
            />
          ) : (
            <input
              {...common}
              className={INPUT}
              type={field.type === 'password' ? 'password' : 'text'}
              inputMode={field.type === 'number' ? 'decimal' : undefined}
              value={text}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
        </>
      )}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mg-text-helper font-medium text-[#B03A55]">
          {error}
        </p>
      ) : (
        field.hint && field.type !== 'file' && <p className="mg-text-helper text-[#5E6B8C]">{field.hint}</p>
      )}
    </div>
  );
}

/** A button for an Action: runs it at once, or asks in a dialog when it needs input or confirmation. */
export function ActionButton({
  action,
  onOutcome,
  compact,
  chip,
  icon,
  plus,
}: {
  action: Action;
  onOutcome: (outcome: Outcome) => void;
  compact?: boolean;
  /** The outlined pill used for a screen's actions. */
  chip?: boolean;
  /** Shown instead of the label, which stays as the button's name. */
  icon?: React.ReactNode;
  plus?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const asks = Boolean(action.fields?.length || action.confirm);
  const lang = langOf(usePortal().ctx.db);

  const run = (input: Values) => {
    const outcome = submitAction(action, input);
    if (outcome.errors) return setErrors(outcome.errors);
    setOpen(false);
    onOutcome({ ...outcome, go: outcome.go ?? action.go });
  };

  return (
    <>
      <button
        type="button"
        aria-label={icon ? action.label : undefined}
        title={icon ? action.label : undefined}
        className={
          icon
            ? `mg-press grid size-8 place-items-center rounded-lg hover:bg-[#F3F6FC] ${action.variant === 'danger' ? 'text-[#C2546E]' : 'text-[#3F6AAE]'}`
            : chip
              ? `${CHIP} ${action.variant === 'danger' ? 'text-[#B03A55] border-[#F0C9D2]' : 'text-[#2F5A94] border-[#CFD9EC]'}`
              : `${BUTTON_BASE} ${BUTTON[action.variant ?? 'primary']} ${compact ? 'min-h-8 px-3 !text-xs' : ''}`
        }
        onClick={() => {
          if (!asks) return run(action.initial ?? {});
          setValues(action.initial ?? {});
          setErrors({});
          setOpen(true);
        }}
      >
        {(chip || plus) && <Plus size={14} aria-hidden="true" />}
        {icon ?? action.label}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={action.title ?? action.label}
        tone={action.variant === 'danger' ? 'danger' : 'default'}
        maxWidthClass="max-w-md"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            // React still bubbles to the form the opening button sits in.
            e.stopPropagation();
            run(values);
          }}
          noValidate
        >
          {action.confirm && <p className="mg-text-body text-[#5E6B8C]">{action.confirm}</p>}
          {action.fields?.map((field) => (
            <FieldInput
              key={field.key}
              idPrefix={action.id}
              field={field}
              value={values[field.key]}
              error={errors[field.key]}
              onChange={(v) => setValues((old) => ({ ...old, [field.key]: v }))}
              onRead={(read) =>
                applyRead(action.fields!, read, (found) => setValues((old) => ({ ...old, ...found })))
              }
            />
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className={`${BUTTON_BASE} ${BUTTON.secondary}`}
              onClick={() => setOpen(false)}
            >
              {tr(lang, 'Hủy')}
            </button>
            <button
              type="submit"
              className={`${BUTTON_BASE} ${BUTTON[action.variant === 'danger' ? 'danger' : 'primary']}`}
            >
              {action.submitLabel ?? tr(lang, 'Xác nhận')}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
