import { diffLawPacksSynthetic, evaluateRcnTimeline, queryLawRulesBitemporal } from '../legal';
import { computeShiftMinutes, formatMoneyMinor } from '../reconcile';
import { INITIAL_RCN_MILESTONES } from '../seed-data';
import type { ServerStoreState } from '../server-store';
import type { LawRule, RcnMilestone, UserRole } from '../types';

export type AiCallerRole = UserRole | 'guest';

export interface ToolExecutionContext {
  role: AiCallerRole;
  actorId: string;
  store: ServerStoreState;
  defaultCountryCode?: string;
  defaultAsOfDate?: string;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  allowedRoles: AiCallerRole[];
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  execute: (
    args: Record<string, unknown>,
    ctx: ToolExecutionContext
  ) => { ok: true; data: unknown } | { ok: false; error: string };
}

export interface ToolTraceRecord {
  toolName: string;
  args: Record<string, unknown>;
  ok: boolean;
  summary: string;
  durationMs: number;
}

const VALID_TOPICS = new Set<LawRule['topic']>([
  'overtime',
  'housing_deduction',
  'minimum_wage',
  'passport_retention',
  'notice_period',
]);

/**
 * Layer 4 — Unified MCP-Compatible Deterministic Tool Registry.
 * Every tool enforces RBAC (`allowedRoles`) and executes pure, verified domain engines
 * so the LLM never guesses arithmetic, dates, or unsupported country rules.
 */
export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'query_law_rules',
    description:
      'Query verified, two-person approved labor law rules for an exact country, effective date, and optional topic (overtime, housing_deduction, minimum_wage, passport_retention, notice_period). Never substitutes another country.',
    allowedRoles: ['guest', 'worker', 'specialist', 'admin'],
    inputSchema: {
      type: 'object',
      properties: {
        countryCode: {
          type: 'string',
          description: 'ISO 2-letter jurisdiction code such as TW, KR, MY, JP, SG, SA.',
        },
        asOfDate: {
          type: 'string',
          description: 'Effective date in YYYY-MM-DD format.',
        },
        topic: {
          type: 'string',
          description:
            'Optional topic filter: overtime, housing_deduction, minimum_wage, passport_retention, or notice_period.',
        },
      },
      required: ['countryCode'],
    },
    execute: (args, ctx) => {
      const countryCode = String(args.countryCode ?? ctx.defaultCountryCode).trim().toUpperCase();
      const asOfDate = String(args.asOfDate ?? ctx.defaultAsOfDate).trim();
      const rawTopic = typeof args.topic === 'string' ? args.topic.trim() : undefined;
      const topic = rawTopic && VALID_TOPICS.has(rawTopic as LawRule['topic'])
        ? (rawTopic as LawRule['topic'])
        : undefined;

      const res = queryLawRulesBitemporal({
        lawPacks: ctx.store.lawPacks,
        countryCode,
        asOfDate,
        topic,
      });

      return {
        ok: true,
        data: {
          supported: res.supported,
          lawPackVersion: res.lawPack ? `${res.lawPack.countryName} ${res.lawPack.version}` : null,
          effectiveFrom: res.lawPack?.effectiveFrom ?? null,
          message: res.message,
          rules: res.rules.map((r) => ({
            id: r.id,
            topic: r.topic,
            hierarchy: r.hierarchy,
            title: r.title,
            summary: r.summary,
            formulaText: r.formulaText,
            sourceCitation: r.sourceCitation,
            effectiveFrom: r.effectiveFrom,
          })),
        },
      };
    },
  },
  {
    name: 'calculate_shift_and_overtime',
    description:
      'Deterministically calculate exact work shift duration (including overnight shifts crossing midnight) and minor-unit overtime pay using integer arithmetic without floating-point drift.',
    allowedRoles: ['guest', 'worker', 'specialist'],
    inputSchema: {
      type: 'object',
      properties: {
        startTime: {
          type: 'string',
          description: 'Shift start time in 24h HH:MM format (e.g. "22:00").',
        },
        endTime: {
          type: 'string',
          description: 'Shift end time in 24h HH:MM format (e.g. "06:00" for overnight).',
        },
        breakMinutes: {
          type: 'number',
          description: 'Unpaid break duration in minutes (default 30).',
        },
        baseHourlyMinor: {
          type: 'number',
          description: 'Base hourly wage in minor currency units (e.g. 50000 for 50,000 VND).',
        },
        multiplierBps: {
          type: 'number',
          description: 'Overtime multiplier in basis points (e.g. 13400 for 1.34x, 15000 for 1.5x).',
        },
        currency: {
          type: 'string',
          description: 'Currency code such as VND, TWD, KRW, MYR, JPY.',
        },
      },
      required: ['startTime', 'endTime'],
    },
    execute: (args) => {
      const startTime = String(args.startTime ?? '').trim();
      const endTime = String(args.endTime ?? '').trim();
      const breakMinutes = Number.isFinite(Number(args.breakMinutes))
        ? Math.max(0, Math.min(480, Math.round(Number(args.breakMinutes))))
        : 30;

      const shift = computeShiftMinutes(startTime, endTime, breakMinutes);
      if (!shift) {
        return {
          ok: false,
          error: 'Invalid shift time format. Expected HH:MM (24-hour clock).',
        };
      }

      const baseHourlyMinor = Number(args.baseHourlyMinor);
      const multiplierBps = Number(args.multiplierBps);
      const currency = String(args.currency ?? 'VND').toUpperCase();

      let estimatedPayMinor: number | null = null;
      if (Number.isFinite(baseHourlyMinor) && baseHourlyMinor > 0) {
        const bps = Number.isFinite(multiplierBps) && multiplierBps >= 10000 ? multiplierBps : 10000;
        estimatedPayMinor = Math.round((shift.totalMinutes * baseHourlyMinor * bps) / (60 * 10000));
      }

      return {
        ok: true,
        data: {
          startTime,
          endTime,
          breakMinutes,
