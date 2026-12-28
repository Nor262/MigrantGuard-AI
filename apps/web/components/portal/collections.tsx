'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { queryRows, type Block, type Outcome, type PageResult } from '@migrantguard/app-core';
import { ActionButton } from './actions';
import { EmptyState, kindOf } from './states';
import { BUTTON, BUTTON_BASE, Card, Chip, Icon, TONE } from './ui';

type List = Extract<Block, { type: 'list' }>;
interface Shared {
  base: string;
  onOutcome: (outcome: Outcome) => void;
}

export function useQuery() {
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<string>();
  const [page, setPage] = useState(1);
  return {
    text,
    filter,
    page,
    setPage,
    setText: (v: string) => (setText(v), setPage(1)),
    setFilter: (v: string) => (setFilter(v), setPage(1)),
    reset: () => (setText(''), setFilter(undefined), setPage(1)),
  };
}

function Toolbar({
  label,
  filters,
  query,
  search,
}: {
  label: string;
  filters?: string[];
  query: ReturnType<typeof useQuery>;
  search: boolean;
}) {
  if (!search && !filters) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      {search && (
        <label className="relative flex-1 min-w-44">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E6B8C]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={`Tìm trong ${label}`}
            placeholder="Tìm…"
            value={query.text}
            onChange={(e) => query.setText(e.target.value)}
            className="mg-text-body w-full min-h-10 rounded-xl border border-[#D5DDEC] pl-9 pr-3"
          />
        </label>
      )}
      {filters?.map((option, i) => {
        const on = query.filter === option || (query.filter === undefined && i === 0);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={on}
            onClick={() => query.setFilter(option)}
            className={`mg-text-badge rounded-full min-h-9 px-3 ${on ? 'bg-[#2B3656] text-white' : 'bg-[#EEF1F7] text-[#5E6B8C]'}`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

/** A search or filter that matches nothing is not the same as having no records. */
export const NoMatch = ({ reset }: { reset: () => void }) => (
  <EmptyState
    kind="search"
    title="Không tìm thấy kết quả phù hợp"
    hint="Thử từ khóa hoặc bộ lọc khác."
    action={{ label: 'Xóa bộ lọc', run: reset }}
  />
);

export function Pager({
  result,
  query,
}: {
  result: PageResult<unknown>;
  query: ReturnType<typeof useQuery>;
}) {
  if (result.pages <= 1) return null;
  const button = `${BUTTON_BASE} ${BUTTON.secondary} min-h-8 px-3 !text-xs`;
  return (
    <nav
      aria-label="Phân trang"
      className="mg-text-helper flex items-center justify-end gap-3 mt-3 text-[#5E6B8C]"
    >
      <span>
        {result.total} mục · trang {result.page}/{result.pages}
      </span>
      <button
        type="button"
        className={button}
        disabled={result.page === 1}
        onClick={() => query.setPage(result.page - 1)}
      >
        Trước
      </button>
      <button
        type="button"
        className={button}
        disabled={result.page === result.pages}
        onClick={() => query.setPage(result.page + 1)}
      >
        Sau
      </button>
    </nav>
  );
}

export function ListView({ block, base, onOutcome }: { block: List } & Shared) {
  const query = useQuery();
  const result = queryRows(block.items, (i) => `${i.title} ${i.sub ?? ''}`, {
    text: query.text,
    filter: query.filter,
    page: query.page,
    groupOf: (i) => i.group,
  });
  return (
    <Card
      title={block.title}
      extra={block.actions?.map((a) => (
        <ActionButton key={a.id} action={a} onOutcome={onOutcome} compact />
      ))}
    >
      <Toolbar
        label={block.title ?? 'danh sách'}
        filters={block.filters}
        query={query}
        search={Boolean(block.search) && block.items.length > 3}
      />
      {result.total === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center">
          {block.items.length ? (
            <NoMatch reset={query.reset} />
          ) : (
            <EmptyState kind={kindOf(block.id, 'list')} title={block.empty ?? 'Chưa có mục nào'} />
          )}
        </div>
      ) : (
        <ul className="divide-y divide-[#E2E8F4]">
          {result.rows.map((item) => {
            const body = (
              <>
                <span className="mg-text-body block font-semibold break-words">{item.title}</span>
                {item.sub && (
                  <span className="mg-text-helper block text-[#5E6B8C] break-words">{item.sub}</span>
                )}
              </>
            );
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <span
                  className={`grid place-items-center size-9 rounded-xl shrink-0 ${TONE[item.tone ?? 'blue']}`}
                >
                  <Icon name={item.icon} size={16} />
                </span>
                {item.go ? (
                  <Link href={`${base}/${item.go}`} className="flex-1 min-w-40 hover:underline">
                    {body}
                  </Link>
                ) : (
                  <div className="flex-1 min-w-40">{body}</div>
                )}
                {item.meta && <span className="mg-text-helper text-[#5E6B8C]">{item.meta}</span>}
                {item.chip && <Chip tone={item.chipTone}>{item.chip}</Chip>}
                {item.actions?.map((a) => (
                  <ActionButton key={a.id} action={a} onOutcome={onOutcome} compact />
                ))}
              </li>
            );
          })}
        </ul>
      )}
      <Pager result={result} query={query} />
      {block.note && <p className="mg-text-helper text-[#5E6B8C] mt-3">{block.note}</p>}
    </Card>
  );
}
