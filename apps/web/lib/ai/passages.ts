// Official legal texts: clean -> split into articles -> classify -> index -> retrieve.
// Retrieval quotes the stored text; nothing here generates an answer.
import crypto from 'node:crypto';
import { chunkText, scoreChunksBm25, tokenizeMultilingual, type RagChunk } from './rag';

export type PassageTopic =
  | 'minimum_wage'
  | 'overtime'
  | 'housing_deduction'
  | 'broker_fee'
  | 'passport_retention'
  | 'notice_period'
  | 'other';

export interface LawPassage {
  id: string;
  sourceId: string;
  countryCode: string;
  article: string;
  topic: PassageTopic;
  text: string;
}

const MAX_PASSAGES = 400;
// Article headings in Vietnamese, English and Chinese official texts.
const HEADING =
  /^(?:(?:Điều|ĐIỀU|Article|ARTICLE|Section|SECTION)\s+\d+[a-z]?|第\s*[\d一二三四五六七八九十百]+\s*條)/;

const TOPICS: [PassageTopic, RegExp][] = [
  ['overtime', /làm thêm|tăng ca|overtime|延長工作|加班/i],
  ['minimum_wage', /lương tối thiểu|minimum wage|基本工資/i],
  ['housing_deduction', /chỗ ở|nhà ở|ký túc|accommodation|lodging|膳宿/i],
  ['broker_fee', /môi giới|phí dịch vụ|recruitment fee|broker|仲介/i],
  ['passport_retention', /hộ chiếu|passport|護照/i],
  ['notice_period', /báo trước|chấm dứt hợp đồng|notice period|termination|預告/i],
];

/** Normalises the text and drops page numbers and control characters. */
export function cleanText(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t\u00A0]+/g, ' ').trim())
    .filter((line) => !/^(?:trang\s*|page\s*)?[-–]?\s*\d+\s*[-–]?(?:\s*\/\s*\d+)?$/i.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const classifyTopic = (text: string): PassageTopic =>
  TOPICS.find(([, pattern]) => pattern.test(text))?.[0] ?? 'other';

/** One passage per article (long ones are cut into overlapping parts), without duplicates. */
export function buildPassages(sourceId: string, countryCode: string, raw: string): LawPassage[] {
  const sections: { article: string; lines: string[] }[] = [];
  for (const line of cleanText(raw).split('\n')) {
    const heading = HEADING.exec(line)?.[0];
    const current = sections.at(-1);
    if (heading) sections.push({ article: heading, lines: [line] });
    else if (current) current.lines.push(line);
    else sections.push({ article: '', lines: [line] });
  }
  const seen = new Set<string>();
  return sections
    .flatMap(({ article, lines }) =>
      chunkText(lines.join(' '), { chunkSize: 900, overlap: 100 }).map((text) => ({ article, text })),
    )
    .filter(({ text }) => text.length >= 40 && !seen.has(text) && seen.add(text))
    .slice(0, MAX_PASSAGES)
    .map(({ article, text }, index) => ({
      id: `${sourceId}-${index}-${crypto.createHash('sha256').update(text).digest('hex').slice(0, 8)}`,
      sourceId,
      countryCode,
      article: article || `Đoạn ${index + 1}`,
      topic: classifyTopic(text),
      text,
    }));
}

const STOPWORDS = new Set(
  (
    'là và của có được không cho các một những này đó thì khi nào sao thế bao nhiêu tôi bạn mình với về ở trong ' +
    'phải làm như hay hoặc nếu đã sẽ đang bị người việc gì ai đâu ' +
    'the is are of to in on for and or do does can my me how what when where much many an be'
  ).split(' '),
);
const terms = (text: string) => [...new Set(tokenizeMultilingual(text).filter((t) => !STOPWORDS.has(t)))];

/**
 * Share of the question's content words that the text contains; 0 means no evidence.
 * shortcut: word based, so scripts written without spaces (Thai, Khmer) and paraphrases are missed;
 * add embeddings when a model key is configured.
 */
export function coverage(question: string, text: string): number {
  const wanted = terms(question);
  if (!wanted.length) return 0;
  const found = new Set(tokenizeMultilingual(text));
  const hits = wanted.filter((t) => found.has(t)).length;
  return hits < Math.min(2, wanted.length) ? 0 : hits / wanted.length;
}

export const MIN_COVERAGE = 0.4;

export interface PassageHit extends LawPassage {
  score: number;
  coverage: number;
}

/** Best passages of one country that carry enough of the question. */
export function searchPassages(
  passages: LawPassage[],
  question: string,
  countryCode: string,
  topK = 3,
): PassageHit[] {
  const own = passages.filter((p) => p.countryCode === countryCode.toUpperCase());
  const chunks: RagChunk[] = own.map((p) => ({
    id: p.id,
    sourceType: 'law_rule',
    countryCode: p.countryCode,
    lawPackVersion: p.sourceId,
    sourceCitation: p.article,
    title: p.article,
    text: p.text,
  }));
  const bm25 = scoreChunksBm25(terms(question).join(' '), chunks);
  return own
    .map((p) => ({ ...p, score: bm25.get(p.id) ?? 0, coverage: coverage(question, p.text) }))
    .filter((p) => p.coverage >= MIN_COVERAGE)
    .sort((a, b) => b.coverage * b.score - a.coverage * a.score)
    .slice(0, topK);
}
