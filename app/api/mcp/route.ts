import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateRequest,
  jsonResponse,
  parseSafeJsonBody,
  SECURITY_HEADERS,
  verifySameOrigin,
} from '@/lib/api-helpers';
import { PROMPT_REGISTRY_VERSION } from '@/lib/ai/prompts';
import { recordAiTelemetry } from '@/lib/ai/telemetry';
import {
  executeMcpTool,
  listMcpToolsForRole,
  type AiCallerRole,
} from '@/lib/ai/tools';
import {
  checkRateLimit,
  getServerStore,
  recordAudit,
  ROLE_RATE_LIMITS,
} from '@/lib/server-store';

/**
 * Layer 4 — Model Context Protocol (MCP) JSON-RPC 2.0 Server Endpoint.
 * Exposes MigrantGuard AI's deterministic labor-law, shift-math, RCN timeline,
 * and emergency-directory tools with strict per-role RBAC and sliding-window rate limiting.
 */
export async function POST(req: NextRequest) {
  const startedAt = Date.now();

  if (!verifySameOrigin(req)) {
    return jsonResponse(
      { jsonrpc: '2.0', id: null, error: { code: -32003, message: 'Origin not allowed' } },
      403
    );
  }

  const { session } = authenticateRequest(req);
  const role: AiCallerRole = session?.role ?? 'guest';
  const actorId = session?.sub ?? 'guest-local';
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rl = checkRateLimit(`${role}:${session ? actorId : clientIp}:mcp`, ROLE_RATE_LIMITS[role]);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32029, message: `Rate limit exceeded. Retry in ${rl.retryAfterSec}s.` },
      },
      {
        status: 429,
        headers: { ...SECURITY_HEADERS, 'Retry-After': String(rl.retryAfterSec) },
      }
    );
  }

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req, 64 * 1024);
  if (!parsed.ok) {
    return jsonResponse(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: parsed.error } },
      400
    );
  }

  const body = parsed.data;
  const id = body.id ?? null;
  const method = typeof body.method === 'string' ? body.method : '';
  const params =
    body.params && typeof body.params === 'object' && !Array.isArray(body.params)
      ? (body.params as Record<string, unknown>)
      : {};

  if (body.jsonrpc !== '2.0' || !method) {
    return jsonResponse(
      { jsonrpc: '2.0', id, error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request.' } },
      400
    );
  }

  if (method === 'initialize') {
    return jsonResponse({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        serverInfo: {
          name: 'migrantguard-mcp',
          version: '1.0.0',
        },
        capabilities: {
          tools: { listChanged: false },
        },
        callerRole: role,
      },
    });
  }

  if (method === 'tools/list') {
    const tools = listMcpToolsForRole(role);
    return jsonResponse({
      jsonrpc: '2.0',
      id,
      result: { tools, callerRole: role },
    });
  }

  if (method === 'tools/call') {
    const toolName = typeof params.name === 'string' ? params.name : '';
    const args =
      params.arguments &&
      typeof params.arguments === 'object' &&
      !Array.isArray(params.arguments)
        ? (params.arguments as Record<string, unknown>)
        : {};

    if (!toolName) {
      return jsonResponse(
        { jsonrpc: '2.0', id, error: { code: -32602, message: 'Missing tool name.' } },
        400
      );
    }

    const store = getServerStore();
    const execRes = executeMcpTool(toolName, args, {
      role,
      actorId,
      store,
      defaultCountryCode: 'TW',
      defaultAsOfDate: new Date().toISOString().slice(0, 10),
    });

    if (!execRes.ok && execRes.error?.includes('RBAC')) {
      recordAudit(store, {
        actorId,
        actorRole: role === 'guest' ? 'worker' : role,
        action: 'Chặn gọi công cụ MCP trái quyền',
        target: `mcp:${toolName}`,
        outcome: 'denied',
        detail: execRes.error,
      });
    }

    recordAiTelemetry({
      endpoint: '/api/mcp',
      role,
      lang: 'vi',
      countryCode: String(args.countryCode ?? 'N/A').slice(0, 8),
      lawPackVersion: 'MCP',
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: 'deterministic',
      model: 'none',
      retrievalMode: 'none',
      cacheHit: false,
      attachmentCount: 0,
      attachmentKinds: [],
      toolsCalled: [toolName],
      guardrailFlags: execRes.ok ? [] : ['mcp_tool_denied_or_error'],
      latencyMs: Date.now() - startedAt,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: execRes.ok ? 'ok' : 'error',
      errorCode: execRes.ok ? undefined : 'TOOL_ERROR',
    });

    if (!execRes.ok) {
      const code = execRes.error?.includes('RBAC') ? -32003 : -32602;
      return jsonResponse(
        {
          jsonrpc: '2.0',
          id,
          error: { code, message: execRes.error ?? 'Tool execution failed.' },
        },
        code === -32003 ? 403 : 400
      );
    }

    return jsonResponse({
      jsonrpc: '2.0',
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(execRes.data) }],
        structuredContent: execRes.data,
        isError: false,
        durationMs: execRes.trace.durationMs,
      },
    });
  }

  return jsonResponse(
    { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } },
    404
  );
}
