'use client';

// A conversation: the messages scroll, the composer sits under them and never over them.
import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { langOf, tr, type Block, type Outcome } from '@migrantguard/app-core';
import { ActionButton } from './actions';
import { Markdown } from './Markdown';
import { EmptyState } from './states';
import { usePortal } from './store';
import { BUTTON, BUTTON_BASE, Card } from './ui';

export function ChatView({
  block,
  onOutcome,
}: {
  block: Extract<Block, { type: 'chat' }>;
  onOutcome: (outcome: Outcome) => void;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const lang = langOf(usePortal().ctx.db);
  const log = useRef<HTMLOListElement>(null);
  // Follows new text only while the reader is already at the end.
  const follow = useRef(true);
  const last = block.messages.at(-1)?.text;
  useEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [last, block.messages.length, text]);

  const send = () => {
    const outcome = block.send(text) ?? {};
    if (outcome.errors) return setError(outcome.errors.text ?? '');
    follow.current = true;
    setText('');
    setError('');
    onOutcome(outcome);
  };
  return (
    <Card>
      <div className="flex h-[min(640px,calc(100dvh-280px))] min-h-[420px] flex-col gap-3 md:h-[min(640px,calc(100dvh-230px))]">
        <ol
          ref={log}
          onScroll={(e) => {
            const box = e.currentTarget;
            follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
          }}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-1"
          aria-live="polite"
        >
          {block.messages.length === 0 && (
            <li className="flex h-full flex-col items-center justify-center gap-3">
              <EmptyState kind="chat" title="Bắt đầu cuộc trò chuyện" hint={block.intro} />
              <div className="flex flex-wrap justify-center gap-2">
                {block.suggestions?.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => setText(tr(lang, question))}
                    className="mg-text-badge rounded-full border border-[#D5DDEC] px-3 py-1.5 text-[#2B3656] hover:bg-[#F3F6FC]"
                  >
                    {tr(lang, question)}
                  </button>
                ))}
              </div>
            </li>
          )}
          {block.messages.map((m) => (
            <li key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : ''}`}>
              <div
                className={`mg-text-body min-w-0 rounded-2xl px-3.5 py-2.5 ${m.from === 'me' ? 'max-w-[85%] bg-[#2B3656] text-white' : 'max-w-[min(92%,46rem)] bg-[#F3F6FC]'}`}
              >
                {m.from === 'me' ? (
                  <p className="whitespace-pre-wrap break-words">{m.text}</p>
                ) : (
                  <Markdown text={m.text} />
                )}
                {m.source && (
                  <p className="mg-text-caption mt-2 border-t border-current/15 pt-1.5 opacity-70">
                    {m.source}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            aria-label={block.placeholder}
            placeholder={block.placeholder}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // Enter while an input method is composing only picks the word.
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              send();
            }}
            className="mg-field mg-text-body max-h-32 min-h-11 min-w-0 flex-1 resize-none field-sizing-content rounded-xl border border-[#D5DDEC] bg-white px-3 py-2.5"
          />
          <button type="submit" aria-label="Gửi" className={`${BUTTON_BASE} ${BUTTON.primary} h-11`}>
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
        {error && (
          <p role="alert" className="mg-text-helper font-medium text-[#B03A55]">
            {error}
          </p>
        )}
        {block.actions && (
          <div className="flex flex-wrap gap-2">
            {block.actions.map((a) => (
              <ActionButton key={a.id} action={a} onOutcome={onOutcome} compact />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
