import { NextResponse } from 'next/server';
import type { TelemetryEvent } from '@silent-qa/shared';
import { supabaseAdmin, ensureUUID } from '@/lib/supabase';
import {
  buildCopilotSystemPrompt,
  computeCopilotSignals,
  mergeTelemetryEvents,
  normalizeEvidenceEvents,
  synthesizeCopilotFallback,
  type CopilotHistoryTurn,
  type CopilotWorkspaceContext,
} from '@/lib/copilot';

export const dynamic = 'force-dynamic';

function toEpochMs(rawTs: unknown): number {
  if (typeof rawTs === 'number' && Number.isFinite(rawTs)) return rawTs;
  if (typeof rawTs === 'string') {
    const asNum = Number(rawTs);
    if (Number.isFinite(asNum) && asNum > 1e11) return asNum;
    const parsed = Date.parse(rawTs);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
}

function normalizeDbEvents(rows: any[] | null | undefined): TelemetryEvent[] {
  return (rows || []).map((e) => ({
    id: String(e.id || crypto.randomUUID()),
    session_id: String(e.session_id || ''),
    ts: toEpochMs(e.ts),
    type: e.type || 'dom',
    severity: e.severity || 'info',
    url: e.url || undefined,
    method: e.method || undefined,
    status: typeof e.status === 'number' ? e.status : undefined,
    selector: e.selector || undefined,
    text: e.text || undefined,
    shape: e.shape || undefined,
    fingerprint: e.fingerprint || undefined,
  }));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message: string | undefined = body?.message;
    const rawHistory: any[] = Array.isArray(body?.history) ? body.history : [];
    const report_id: string | undefined = body?.report_id || undefined;
    const session_id: string | undefined = body?.session_id || undefined;
    const workspaceContext: CopilotWorkspaceContext | null = body?.workspace_context || null;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const history: CopilotHistoryTurn[] = rawHistory
      .filter((h) => h && typeof h.content === 'string')
      .slice(-8)
      .map((h) => ({
        role: h.role === 'assistant' ? 'assistant' : 'user',
        content: String(h.content).slice(0, 2000),
      }));

    // 1. Fetch Active Report (with parent complaint note & session_id), Fleet Reports, Email Audit & Global Errors in parallel
    const [activeReportRes, recentReportsRes, globalErrorsRes, emailLogsRes] = await Promise.all([
      report_id
        ? supabaseAdmin
            .from('reports')
            .select('*, complaints(note, session_id, picked_selector, submitted_at)')
            .eq('id', report_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabaseAdmin
        .from('reports')
        .select('id, title, severity, status, steps, expected, actual, root_cause, confidence, evidence, created_at, complaints(note, session_id)')
        .order('created_at', { ascending: false })
        .limit(8),
      supabaseAdmin
        .from('events')
        .select('id, session_id, type, severity, selector, text, url, method, status, ts')
        .or('severity.eq.error,type.eq.error,status.gte.500')
        .order('ts', { ascending: false })
        .limit(12),
      report_id
        ? supabaseAdmin
            .from('email_log')
            .select('id, to_addresses, status, sent_at, error')
            .eq('report_id', report_id)
            .order('sent_at', { ascending: false })
            .limit(5)
        : Promise.resolve({ data: [], error: null }),
    ]);

    let activeReport: Record<string, any> | null = activeReportRes.data || null;
    if (activeReport) {
      const rawComplaint = Array.isArray(activeReport.complaints)
        ? activeReport.complaints[0]
        : activeReport.complaints;
      activeReport = {
        ...activeReport,
        raw_note: activeReport.raw_note || rawComplaint?.note || activeReport.title,
        picked_selector: activeReport.picked_selector || rawComplaint?.picked_selector || null,
        session_id: activeReport.session_id || rawComplaint?.session_id || null,
      };
    }

    const resolvedSessionId: string | null =
      session_id ||
      activeReport?.session_id ||
      workspaceContext?.selectedSessionId ||
      null;

    // 2. Fetch Session Metadata + Session/Recent Telemetry Events
    const [sessionEventsRes, sessionMetaRes] = await Promise.all([
      resolvedSessionId
        ? supabaseAdmin
            .from('events')
            .select('id, session_id, type, severity, selector, text, url, method, status, ts')
            .eq('session_id', ensureUUID(resolvedSessionId))
            .order('ts', { ascending: false })
            .limit(25)
        : supabaseAdmin
            .from('events')
            .select('id, session_id, type, severity, selector, text, url, method, status, ts')
            .order('ts', { ascending: false })
            .limit(20),
      resolvedSessionId
        ? supabaseAdmin
            .from('sessions')
            .select('id, app_url, user_agent, started_at')
            .eq('id', ensureUUID(resolvedSessionId))
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    const recentEvents = normalizeDbEvents(sessionEventsRes.data);
    const globalErrors = normalizeDbEvents(globalErrorsRes.data);
    const evidenceEvents = normalizeEvidenceEvents(activeReport).map((e) => ({
      ...e,
      ts: toEpochMs(e.ts),
    }));
    const combinedEvents = mergeTelemetryEvents(recentEvents, evidenceEvents);
    const signalSummary = computeCopilotSignals(combinedEvents);
    const recentReports = recentReportsRes.data || [];
    const emailLogs = emailLogsRes.data || [];

    // 3. Build Grounded, Prompt-Injection-Safe System Prompt
    const copilotInput = {
      message,
      history,
      activeReport,
      recentReports,
      recentEvents,
      globalErrors,
      signalSummary,
      sessionMeta: sessionMetaRes.data || null,
      emailLogs,
      workspaceContext,
      resolvedSessionId,
    };

    const systemPrompt = buildCopilotSystemPrompt(copilotInput);

    // 4. Dispatch to Configured LLM Provider (Gemini or OpenRouter/OpenAI-compatible)
    const provider = (process.env.LLM_PROVIDER || 'openrouter').toLowerCase();
    const model =
      process.env.LLM_MODEL ||
      (provider === 'gemini'
        ? 'gemini-1.5-flash'
        : 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free');
    const chatTimeoutMs = Number(process.env.CHAT_TIMEOUT_MS ?? 10000);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), chatTimeoutMs);

    let aiReply = '';
    let usedAi = false;

    try {
      if (provider === 'gemini') {
        const geminiKey = process.env.GEMINI_API_KEY || '';
        if (geminiKey) {
          const geminiContents = [
            ...history.map((h) => ({
              role: h.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: h.content }],
            })),
            { role: 'user', parts: [{ text: message }] },
          ];

          const aiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: geminiContents,
                generationConfig: {
                  temperature: 0.35,
                  maxOutputTokens: 2500,
                },
              }),
              signal: controller.signal,
            }
          );

          if (aiRes.ok) {
            const aiData = await aiRes.json();
            aiReply = aiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (aiReply.trim()) usedAi = true;
          }
        }
      } else {
        const baseUrl = process.env.LLM_BASE_URL || 'https://openrouter.ai/api/v1';
        const apiKey = process.env.LLM_API_KEY || '';
        if (apiKey) {
          const messages = [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: message },
          ];

          const aiRes = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
              'HTTP-Referer': 'https://silentqa.dev',
              'X-Title': 'Silent QA Copilot',
            },
            body: JSON.stringify({
              model,
              messages,
              temperature: 0.35,
              max_tokens: 2500,
            }),
            signal: controller.signal,
          });

          if (aiRes.ok) {
            const aiData = await aiRes.json();
            aiReply = aiData?.choices?.[0]?.message?.content || '';
            if (aiReply.trim()) usedAi = true;
          }
        }
      }
    } catch (e: any) {
      console.warn('QA Copilot AI provider fallback triggered:', e?.message);
    } finally {
      clearTimeout(timer);
    }

    // 5. Intelligent Deterministic Synthesizer if Provider Unavailable or Unconfigured
    if (!aiReply.trim()) {
      aiReply = synthesizeCopilotFallback(copilotInput);
    }

    return NextResponse.json({
      success: true,
      reply: aiReply,
      meta: {
        engine: usedAi ? 'llm' : 'deterministic',
        provider: usedAi ? provider : 'copilot-synthesizer',
        model: usedAi ? model : 'context-synthesizer-v2',
        active_report_id: activeReport?.id || null,
        active_report_title: activeReport?.title || null,
        session_id: resolvedSessionId,
        route: workspaceContext?.route || null,
        events_referenced: combinedEvents.length,
        evidence_count: evidenceEvents.length,
        fleet_count: recentReports.length,
        global_errors_count: globalErrors.length,
        signals: {
          duplicate_requests:
            (signalSummary.duplicate_request_count || 0) +
            (signalSummary.detected_duplicate_bursts || 0),
          network_failures: signalSummary.failed_request_count || 0,
          console_errors: signalSummary.error_count || 0,
          unresponsive_buttons: signalSummary.dead_click_count || 0,
        },
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'QA Copilot error', details: err?.message },
      { status: 500 }
    );
  }
}
