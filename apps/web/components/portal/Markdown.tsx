'use client';

// The assistant writes Markdown. Raw HTML in it is not rendered (react-markdown's default).
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import 'katex/dist/katex.min.css';

export function Markdown({ text }: { text: string }) {
  return (
    <div className="mg-md">
      <ReactMarkdown
        // One "$" is money, not the start of a formula: maths needs "$$".
        remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: false }]]}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ({ node: _, ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
          table: ({ node: _, ...props }) => (
            <div className="mg-md-scroll">
              <table {...props} />
            </div>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
