// Layer 4 — the only place that runs the model ↔ MCP tool conversation.
import { executeWithRetryAndTimeout, getGeminiClient } from '@/lib/ai/client';
import { executeMcpTool, type ToolTraceRecord } from '@/lib/ai/tools';
import { getServerStore } from '@/lib/server-store';
import type { AgentContext } from './context';
import { extractTextFromInteraction } from './content';

export type GeminiClient = NonNullable<ReturnType<typeof getGeminiClient>>;

interface Interaction {
  output_text?: string;
  steps?: Array<{
    type?: string;
    id?: string;
    name?: string;
    arguments?: Record<string, unknown>;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}

/**
 * Appends tool calls and their results to `steps` (mutated) until the model answers in prose
 * or `maxTurns` is reached. Returns that prose, or '' if none yet.
 */
export async function runToolLoop(params: {
  ctx: AgentContext;
  ai: GeminiClient;
  request: Record<string, unknown>;
  steps: Array<Record<string, unknown>>;
  maxTurns: number;
  timeoutMs: number;
  maxRetries?: number;
  toolTraces: ToolTraceRecord[];
  toolsCalled: string[];
  onCall?: (name: string, args: Record<string, unknown>) => void;
  onResult?: (name: string, ok: boolean, durationMs: number) => void;
}): Promise<string> {
  const { ctx, ai, request, steps, toolTraces, toolsCalled } = params;
  for (let turn = 0; turn < params.maxTurns; turn++) {
    const interaction = (await executeWithRetryAndTimeout(
      () => ai.interactions.create({ ...request, input: steps, store: false } as never),
      { timeoutMs: params.timeoutMs, maxRetries: params.maxRetries ?? 1 },
    )) as Interaction;

    const fnCalls = (interaction.steps ?? []).filter((s) => s.type === 'function_call');
    if (fnCalls.length === 0) return extractTextFromInteraction(interaction);

    steps.push(...(interaction.steps ?? []));
    for (const call of fnCalls) {
      const name = call.name ?? 'unknown_tool';
      params.onCall?.(name, call.arguments ?? {});
      const res = executeMcpTool(name, call.arguments ?? {}, {
        role: ctx.role,
        actorId: ctx.actorId,
        store: getServerStore(),
        defaultCountryCode: ctx.countryCode,
        defaultAsOfDate: ctx.asOfDate,
      });
      toolTraces.push(res.trace);
      toolsCalled.push(name);
      params.onResult?.(name, res.ok, res.trace.durationMs);
      steps.push({
        type: 'function_result',
        call_id: call.id ?? name,
        name,
        result: JSON.stringify(res.ok ? res.data : { error: res.error }),
      });
    }
  }
  return '';
}
