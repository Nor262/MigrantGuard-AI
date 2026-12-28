// Translates what is about to be drawn. Each app's JSX runtime passes every element's props
// through here, so screens keep writing Vietnamese and stored values are never changed.
import { tr, type SupportedLang } from './index.js';

let lang: SupportedLang = 'vi';
const cache = new Map<string, string>();

/** The language on screen, for text that is looked up by key instead. */
export const renderLang = (): SupportedLang => lang;

export function setRenderLang(next: SupportedLang): void {
  if (next !== lang) cache.clear();
  lang = next;
}

function text(value: string): string {
  const core = value.trim();
  if (!/[a-zA-ZÀ-ỹ]/.test(core)) return value;
  let out = cache.get(core);
  if (out === undefined) {
    out = tr(lang, core);
    if (cache.size > 5000) cache.clear();
    cache.set(core, out);
  }
  return out === core ? value : value.replace(core, () => out);
}

const isText = (v: unknown) => typeof v === 'string' || typeof v === 'number';

/** `{count} mục` arrives as two pieces; they are matched together first, then one by one. */
function children(value: unknown): unknown {
  if (typeof value === 'string') return text(value);
  if (!Array.isArray(value)) return value;
  const out: unknown[] = [];
  for (let i = 0; i < value.length;) {
    let end = i;
    while (end < value.length && isText(value[end])) end += 1;
    if (end === i) {
      out.push(value[i++]);
      continue;
    }
    const run = value.slice(i, end);
    const joined = run.join('');
    const whole = text(joined);
    if (whole !== joined) out.push(whole);
    else out.push(...run.map((piece) => (typeof piece === 'string' ? text(piece) : piece)));
    i = end;
  }
  return out;
}

// Also on components such as a router link, which hand these on to the page.
const ATTRS = ['title', 'aria-label', 'alt', 'data-label', 'placeholder', 'accessibilityLabel'];

export function translateProps<P>(type: unknown, props: P): P {
  if (lang === 'vi' || !props) return props;
  const source = props as Record<string, unknown>;
  const out = { ...source };
  // Without a value, an option submits its visible text.
  if (type === 'option' && out.value === undefined) out.value = out.children;
  if ('children' in out) out.children = children(out.children);
  for (const name of ATTRS) {
    const attr = out[name];
    if (typeof attr === 'string') out[name] = text(attr);
  }
  return out as P;
}
