'use client';

import { Kpis } from './Kpis';
import { useState } from 'react';
import Link from 'next/link';
import {
  formAction,
  submitAction,
  validate,
  type Block,
  type Outcome,
  type Values,
} from '@migrantguard/app-core';
import { Modal } from '@/components/ui/Modal';
import { ActionButton, applyRead, FieldInput } from './actions';
import { ChartView } from './charts';
import { ChatView } from './Chat';
import { ListView } from './collections';
import { TableView } from './TableView';
import { BUTTON, BUTTON_BASE, Chip, Card, TONE } from './ui';

interface Props {
  base: string;
  onOutcome: (outcome: Outcome) => void;
}

function FormView({ block, onOutcome }: { block: Extract<Block, { type: 'form' }> } & Props) {
  // Only what the user changed is kept here, so stored values stay live underneath.
  const [edits, setEdits] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const values: Values = { ...block.values, ...edits };
  const action = formAction(block);
  const send = () => {
    setConfirming(false);
    const outcome = submitAction(action, values);
    setErrors(outcome.errors ?? {});
    if (outcome.errors) return;
    setEdits({});
    onOutcome(outcome);
  };
  return (
    <Card title={block.title}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const problems = validate(block.fields, values);
          setErrors(problems);
          if (Object.keys(problems).length) return;
          if (action.confirm) setConfirming(true);
          else send();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
          {block.fields.map((field) => (
            <FieldInput
              key={field.key}
              idPrefix={block.id}
              field={field}
              value={values[field.key]}
              error={errors[field.key]}
              onChange={(v) => setEdits((old) => ({ ...old, [field.key]: v }))}
              onRead={(read) =>
                applyRead(block.fields, read, (found) => setEdits((old) => ({ ...old, ...found })))
              }
            />
          ))}
        </div>
        {block.note && <p className="mg-text-helper text-[#5E6B8C] mt-3">{block.note}</p>}
        <div className="flex flex-wrap gap-2 mt-4">
          <button type="submit" className={`${BUTTON_BASE} ${BUTTON[action.variant ?? 'primary']}`}>
            {action.label}
          </button>
          {block.actions?.map((a) => (
            <ActionButton key={a.id} action={a} onOutcome={onOutcome} />
          ))}
        </div>
      </form>
      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title={action.title ?? action.label}
        maxWidthClass="max-w-md"
      >
        <p className="mg-text-body text-[#5E6B8C]">{action.confirm}</p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={`${BUTTON_BASE} ${BUTTON.secondary}`}
            onClick={() => setConfirming(false)}
          >
            Hủy
          </button>
          <button type="button" className={`${BUTTON_BASE} ${BUTTON.primary}`} onClick={send}>
            Xác nhận
          </button>
        </div>
      </Modal>
    </Card>
  );
}

export function BlockView({ block, base, onOutcome }: { block: Block } & Props) {
  const shared = { base, onOutcome };
  switch (block.type) {
    case 'table':
      return <TableView block={block} {...shared} />;
    case 'list':
      return <ListView block={block} {...shared} />;
    case 'form':
      return <FormView block={block} {...shared} />;
    case 'chat':
      return <ChatView block={block} {...shared} />;
    case 'chart':
      return (
        <Card title={block.title} extra={block.unit && <Chip tone="blue">● {block.unit}</Chip>}>
          <ChartView block={block} />
        </Card>
      );
    case 'kpis':
      return <Kpis block={block} base={base} />;
    case 'banner':
      return (
        <div
          className={`rounded-2xl p-4 col-span-full flex flex-wrap items-center gap-3 ${TONE[block.tone]}`}
        >
          <div className="mr-auto min-w-52">
            <p className="mg-text-label">{block.title}</p>
            {block.text && <p className="mg-text-body text-[#2B3656]">{block.text}</p>}
          </div>
          {block.actions?.map((a) => (
            <ActionButton key={a.id} action={a} onOutcome={onOutcome} compact />
          ))}
        </div>
      );
    case 'steps':
      return (
        <div className="col-span-full">
          <Card title={block.title}>
            <ol className="flex flex-wrap gap-2">
              {block.steps.map((step, i) => (
                <li
                  key={step}
                  aria-current={i === block.current ? 'step' : undefined}
                  className={`mg-text-badge flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1.5 ${i < block.current ? TONE.teal : i === block.current ? 'bg-[#2B3656] text-white' : TONE.grey}`}
                >
                  <span className="mg-text-caption grid place-items-center size-5 rounded-full bg-white text-[#2B3656]">
                    {i < block.current ? '✓' : i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>
        </div>
      );
    case 'text':
      return (
        <Card title={block.title}>
          <div
            className={`space-y-1.5 ${block.mono ? 'font-mono text-[13px] whitespace-pre-wrap break-words' : 'mg-text-body'}`}
          >
            {block.lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          {block.actions && (
            <div className="flex flex-wrap gap-2 mt-3">
              {block.actions.map((a) => (
                <ActionButton key={a.id} action={a} onOutcome={onOutcome} compact />
              ))}
            </div>
          )}
        </Card>
      );
    case 'toggles':
      return (
        <Card title={block.title}>
          <ul className="divide-y divide-[#E2E8F4]">
            {block.items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 py-2.5">
                <div className="mr-auto min-w-0">
                  <p className="mg-text-body font-semibold">{item.label}</p>
                  {item.sub && <p className="mg-text-helper text-[#5E6B8C]">{item.sub}</p>}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.value}
                  aria-label={item.label}
                  onClick={() => onOutcome(item.set(!item.value) ?? {})}
                  className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${item.value ? 'bg-[#2B3656]' : 'bg-[#C9D2E6]'}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${item.value ? 'translate-x-5' : ''}`}
                  />
                </button>
              </li>
            ))}
          </ul>
          {block.note && <p className="mg-text-helper text-[#5E6B8C] mt-3">{block.note}</p>}
        </Card>
      );
  }
}
