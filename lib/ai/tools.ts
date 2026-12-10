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
          overnight: shift.overnight,
          totalMinutes: shift.totalMinutes,
          totalHours: Number((shift.totalMinutes / 60).toFixed(2)),
          estimatedPayMinor,
          estimatedPayFormatted:
            estimatedPayMinor !== null ? formatMoneyMinor(estimatedPayMinor, currency) : 'Chưa đủ dữ liệu',
        },
      };
    },
  },
  {
    name: 'evaluate_transition_timeline',
    description:
      'Run the Rights Compliance Navigator (RCN) feasibility checker on job-transfer / resignation notice milestones and produce concrete counterexamples if a deadline or notice period is violated.',
    allowedRoles: ['guest', 'worker', 'specialist'],
    inputSchema: {
      type: 'object',
      properties: {
        noticeDayOffset: {
          type: 'number',
          description:
            'Optional override day offset for the employer notice milestone (e.g. 10 vs required minimum day 14).',
        },
        transferFilingDayOffset: {
          type: 'number',
          description: 'Optional override day offset for filing the transfer dossier.',
        },
      },
    },
    execute: (args) => {
      const milestones: RcnMilestone[] = INITIAL_RCN_MILESTONES.map((m, idx) => {
        if (idx === 0 && Number.isFinite(Number(args.noticeDayOffset))) {
          return { ...m, dayOffset: Math.round(Number(args.noticeDayOffset)) };
        }
        if (idx === 1 && Number.isFinite(Number(args.transferFilingDayOffset))) {
          return { ...m, dayOffset: Math.round(Number(args.transferFilingDayOffset)) };
        }
        return { ...m };
      });
      const result = evaluateRcnTimeline(milestones);
      return {
        ok: true,
        data: {
          feasible: result.feasible,
          milestonesChecked: milestones.length,
          violations: result.violations,
        },
      };
    },
  },
  {
    name: 'lookup_verified_channels',
    description:
      'Look up verified labor protection hotlines, emergency numbers, NGOs, unions, and embassies for a destination country.',
    allowedRoles: ['guest', 'worker', 'specialist', 'admin'],
    inputSchema: {
      type: 'object',
      properties: {
        countryCode: {
          type: 'string',
          description: 'ISO 2-letter country code (TW, KR, MY, JP, etc.).',
        },
        type: {
          type: 'string',
          description: 'Optional filter: emergency, ngo, union, or embassy.',
        },
      },
      required: ['countryCode'],
    },
    execute: (args, ctx) => {
      const cc = String(args.countryCode ?? ctx.defaultCountryCode).trim().toUpperCase();
      const channelType = typeof args.type === 'string' ? args.type.trim().toLowerCase() : '';
      const channels = ctx.store.verifiedChannels.filter(
        (c) =>
          (c.countryCode.toUpperCase() === cc || c.type === 'emergency') &&
          (!channelType || c.type === channelType)
      );
      return {
        ok: true,
        data: {
          countryCode: cc,
          count: channels.length,
          channels: channels.map((c) => ({
            name: c.name,
            type: c.type,
            phone: c.phone,
            hours: c.hours,
            languages: c.languages,
            verifiedAt: c.verifiedAt,
          })),
        },
      };
    },
  },
  {
    name: 'check_law_pack_impact_diff',
    description:
      'Compare two Law Pack versions on synthetic benchmark fixtures (Z3 governance tool for Specialists & Admins; zero access to real worker records).',
    allowedRoles: ['specialist', 'admin'],
    inputSchema: {
      type: 'object',
      properties: {
        countryCode: {
          type: 'string',
          description: 'ISO country code to inspect approved vs draft law pack differences.',
        },
      },
      required: ['countryCode'],
    },
    execute: (args, ctx) => {
      const cc = String(args.countryCode ?? 'TW').trim().toUpperCase();
      const matching = ctx.store.lawPacks.filter((p) => p.countryCode.toUpperCase() === cc);
      if (matching.length === 0) {
        return { ok: false, error: `No law packs found for country ${cc}.` };
      }
      const oldPack = matching[matching.length - 1];
      const newPack = matching[0];
      const rows = diffLawPacksSynthetic(oldPack, newPack);
      return {
        ok: true,
        data: {
          countryCode: cc,
          compared: `${oldPack.version} -> ${newPack.version}`,
          rows,
        },
      };
    },
  },
];

/**
 * List tools available for a given role in standard MCP `tools/list` format.
 */
export function listMcpToolsForRole(role: AiCallerRole) {
  return MCP_TOOLS.filter((t) => t.allowedRoles.includes(role)).map((t) => ({
    name: t.name,
    description: t.description,
    inputSchema: t.inputSchema,
  }));
}

/**
 * Return Gemini Interactions API `{ type: "function", name, description, parameters }` declarations
 * filtered strictly by the caller's RBAC role.
 */
export function getGeminiToolDeclarations(role: AiCallerRole) {
  return MCP_TOOLS.filter((t) => t.allowedRoles.includes(role)).map((t) => ({
    type: 'function' as const,
    name: t.name,
    description: t.description,
    parameters: t.inputSchema,
  }));
}

/**
 * Execute a named tool with strict RBAC role verification and timing trace.
 */
export function executeMcpTool(
  toolName: string,
  rawArgs: unknown,
  ctx: ToolExecutionContext
): { ok: true; data: unknown; trace: ToolTraceRecord } | { ok: false; error: string; trace: ToolTraceRecord } {
  const started = Date.now();
  const args =
    rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {};

  const def = MCP_TOOLS.find((t) => t.name === toolName);
  if (!def) {
    const durationMs = Date.now() - started;
    return {
      ok: false,
      error: `Unknown tool: ${toolName}`,
      trace: { toolName, args, ok: false, summary: 'Unknown tool', durationMs },
    };
  }

  if (!def.allowedRoles.includes(ctx.role)) {
    const durationMs = Date.now() - started;
    return {
      ok: false,
      error: `RBAC denied: role '${ctx.role}' is not permitted to invoke tool '${toolName}'.`,
      trace: {
        toolName,
        args,
        ok: false,
        summary: `RBAC denied for role ${ctx.role}`,
        durationMs,
      },
    };
  }

  try {
    const result = def.execute(args, ctx);
    const durationMs = Date.now() - started;
    if (!result.ok) {
      return {
        ok: false,
        error: result.error,
        trace: { toolName, args, ok: false, summary: result.error, durationMs },
      };
    }
    const summaryText = JSON.stringify(result.data).slice(0, 140);
    return {
      ok: true,
      data: result.data,
      trace: { toolName, args, ok: true, summary: summaryText, durationMs },
    };
  } catch (err) {
    const durationMs = Date.now() - started;
    const msg = err instanceof Error ? err.message : 'Tool execution error';
    return {
      ok: false,
      error: msg,
      trace: { toolName, args, ok: false, summary: msg, durationMs },
    };
  }
}
