'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  fieldKey,
  findScreen,
  fold,
  FLOWS,
  moveTo,
  readRun,
  restart,
  saveValue,
  slugify,
  stepCount,
  type FlowLink,
  type Role,
} from '@migrantguard/app-core';
import { FieldInput } from './actions';
import { ROLE_PATH, usePortal } from './store';
import { BUTTON, BUTTON_BASE, Card, Chip, TONE } from './ui';

export function FlowList({ role }: { role: Role }) {
  const { ctx } = usePortal();
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const base = `/portal/${ROLE_PATH[role]}/quy-trinh`;
  const found = FLOWS[role].filter((f) => fold(f.title).includes(fold(text.trim())));
  const pages = Math.max(1, Math.ceil(found.length / 12));
  const current = Math.min(page, pages);
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Tất cả chức năng</h1>
      <input
        type="search"
        aria-label="Tìm chức năng"
        placeholder="Tìm chức năng…"
        value={text}
        onChange={(e) => (setText(e.target.value), setPage(1))}
        className="w-full max-w-md min-h-11 rounded-xl border border-[#D5DDEC] bg-white px-3 text-sm"
      />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {found.slice((current - 1) * 12, current * 12).map((flow) => {
          const step = readRun(ctx, flow).step;
          return (
            <li key={flow.code}>
              <Link
                href={`${base}/${slugify(flow.code)}`}
                className="flex h-full flex-col gap-2 rounded-2xl bg-white border border-[#E2E8F4] p-4 hover:border-[#5B84BF]"
              >
                <span className="text-sm font-semibold mr-auto">{flow.title}</span>
                <span className="flex items-center justify-between text-xs text-[#5E6B8C]">
                  {stepCount(flow)} bước
                  {step === 'done' ? (
                    <Chip tone="teal">Đã hoàn tất</Chip>
                  ) : ctx.db.get('flowRuns', flow.code) ? (
                    <Chip tone="amber">Đang làm</Chip>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!found.length && <p className="text-sm text-[#5E6B8C]">Không có chức năng nào khớp.</p>}
      {pages > 1 && (
        <nav aria-label="Phân trang" className="flex items-center gap-3 text-xs text-[#5E6B8C]">
          <button
            type="button"
            className={`${BUTTON_BASE} ${BUTTON.secondary}`}
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            Trước
          </button>
          <span>
            Trang {current}/{pages}
          </span>
          <button
            type="button"
            className={`${BUTTON_BASE} ${BUTTON.secondary}`}
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
          >
            Sau
          </button>
        </nav>
      )}
    </div>
  );
}

export function FlowView({ role, code }: { role: Role; code: string }) {
  const { ctx, notify } = usePortal();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const base = `/portal/${ROLE_PATH[role]}`;
  const flow = FLOWS[role].find((f) => slugify(f.code) === code);
  if (!flow)
    return (
      <p className="py-16 text-center">
        Không tìm thấy quy trình.{' '}
        <Link className="underline" href={`${base}/quy-trinh`}>
          Xem danh sách
        </Link>
      </p>
    );

  const state = readRun(ctx, flow);
  const step = flow.steps[state.step]!;
  const total = stepCount(flow);
  const index = /^s(\d+)$/.exec(step.id)?.[1];

  const follow = (link: FlowLink) => {
    if (link.to) {
      setErrors(moveTo(ctx, flow, link.to));
      return;
    }
    if (link.toast) notify(link.toast);
    // A link to another flow, or to the screen this flow was opened from.
    else if (link.screen) {
      const other = FLOWS[role].find((f) => link.screen!.startsWith(`${f.code}_`));
      router.push(
        other
          ? `${base}/quy-trinh/${slugify(other.code)}`
          : findScreen(role, slugify(link.screen))
            ? `${base}/${slugify(link.screen)}`
            : `${base}/quy-trinh`,
      );
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <Link href={`${base}/quy-trinh`} className="text-xs font-semibold text-[#2F5A94]">
        ‹ Tất cả chức năng
      </Link>
      <h1 className="font-display text-2xl font-bold">{flow.title}</h1>
      <div className="flex items-center gap-3 text-xs text-[#5E6B8C]">
        <b className="text-[#2B3656]">
          {index
            ? `Bước ${index}/${total}`
            : step.id === 'done'
              ? 'Hoàn tất'
              : step.id.startsWith('E')
                ? 'Lỗi cần xử lý'
                : 'Trường hợp thay thế'}
        </b>
        <div className="flex-1 h-1.5 rounded-full bg-[#E2E8F4]" aria-hidden="true">
          <div
            className="h-full rounded-full bg-[#46598C]"
            style={{ width: `${step.id === 'done' ? 100 : index ? (Number(index) / total) * 100 : 0}%` }}
          />
        </div>
      </div>
      <Card>
        <form
          noValidate
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const next = step.buttons?.findLast((b) => b.to) ?? step.buttons?.at(-1);
            if (next) follow(next);
          }}
        >
          {step.question && <p className="font-semibold">{step.question}</p>}
          {step.notes?.map((note) => (
            <p
              key={note}
              className={`text-sm rounded-xl px-3 py-2 ${step.id.startsWith('E') ? TONE.rose : step.id.startsWith('A') ? TONE.amber : 'bg-[#F3F6FC]'}`}
            >
              {note}
            </p>
          ))}
          {step.items && (
            <ul className="divide-y divide-[#E2E8F4]">
              {step.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3 py-2 text-sm">
                  <div className="mr-auto">
                    <p className="font-semibold">{item.title}</p>
                    {item.sub && <p className="text-xs text-[#5E6B8C]">{item.sub}</p>}
                  </div>
                  {item.chip && <Chip tone="blue">{item.chip}</Chip>}
                </li>
              ))}
            </ul>
          )}
          {step.fields?.map((field) => (
            <FieldInput
              key={`${flow.code}-${step.id}-${field.key}`}
              idPrefix={step.id}
              field={field}
              value={state.values[fieldKey(step, field)]}
              error={errors[fieldKey(step, field)]}
              onChange={(v) => saveValue(ctx, flow, fieldKey(step, field), v)}
            />
          ))}
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            {step.id === 'done' && (
              <button
                type="button"
                className={`${BUTTON_BASE} ${BUTTON.secondary} mr-auto`}
                onClick={() => restart(ctx, flow)}
              >
                Làm lại từ đầu
              </button>
            )}
            {step.buttons?.map((b, i) => (
              <button
                key={`${b.label}-${i}`}
                type="button"
                onClick={() => follow(b)}
                className={`${BUTTON_BASE} ${i === step.buttons!.length - 1 ? BUTTON.primary : BUTTON.secondary}`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </form>
      </Card>
      {step.alts && (
        <Card title="Gặp tình huống khác?">
          <ul className="space-y-2">
            {step.alts.map((alt) => (
              <li key={alt.text}>
                <button
                  type="button"
                  onClick={() => follow(alt)}
                  className="flex w-full items-start gap-3 rounded-xl border border-[#E2E8F4] p-3 text-left text-[13px] hover:bg-[#F3F6FC]"
                >
                  <Chip tone={alt.kind === 'Lỗi' ? 'rose' : 'amber'}>{alt.kind}</Chip>
                  <span>{alt.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
