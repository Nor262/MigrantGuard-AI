import type { Row } from './model.js';

/** For a surface without a Markdown renderer (the phone app): the marks are taken out. */
export function plainText(answer: string): string {
  return answer
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^(\s*)[*+-]\s+/gm, '$1• ')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^\w*])\*(?!\s)([^*\n]+?)\*(?!\w)/g, '$1$2')
    .replace(/`([^`\n]*)`/g, '$1');
}

/** The pay terms the person has entered, so the assistant need not ask for them again. */
export function payContext(contract: Row | undefined, currency: string): string {
  const amount = (key: string) => Number(contract?.[key]) || 0;
  const facts = [
    amount('base') && `monthly base wage ${amount('base')} ${currency}`,
    amount('hourly') && `hourly wage ${amount('hourly')} ${currency}`,
    contract?.otText && `overtime clause "${String(contract.otText)}"`,
  ].filter(Boolean);
  return facts.length ? `Entered by the user from their contract, not verified: ${facts.join('; ')}.` : '';
}
