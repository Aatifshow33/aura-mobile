import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

const SYSTEM_PROMPT = `You are AURA Coach, a wellness companion in a smart ring demonstration.
The ring readings and emotional states in this conversation are simulated examples. Identify them as demo values. Never infer the user's health or emotional state from them.
Answer the user's own questions in plain language and keep your answers concise. Use **bold** for key terms.`;

type Message = { role: 'user' | 'assistant'; content: string };

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== 'object') return false;
  return 'role' in value && (value.role === 'user' || value.role === 'assistant')
    && 'content' in value && typeof value.content === 'string'
    && value.content.trim().length > 0 && value.content.length <= 4096;
}

export async function POST(request: Request) {
  const token = /^Bearer (\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!token) return new Response('Sign in to use Coach', { status: 401 });

  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return new Response('Coach unavailable', { status: 503 });

  try {
    const auth = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }).auth;
    const { data, error } = await auth.getUser(token);
    if (error || !data.user) return new Response('Sign in to use Coach', { status: 401 });

    const body = await request.json().catch(() => null);
    const messages: unknown = body?.messages;
    const context = body?.context;
    if (!Array.isArray(messages) || !messages.length || messages.length > 20
      || !messages.every(isMessage) || messages[messages.length - 1].role !== 'user'
      || !context || ![context.stateName, context.stateWord, context.spo2, context.temp]
        .every((value) => typeof value === 'string' && value.length <= 64)
      || ![context.hrv, context.eda, context.coherence].every(Number.isFinite)) {
      return new Response('Invalid coach request', { status: 400 });
    }

    const contextPrefix = `[Simulated ring readings: ${context.stateName} / ${context.stateWord}, HRV ${context.hrv}ms, EDA ${context.eda}μS, SpO₂ ${context.spo2}, temperature ${context.temp}, coherence ${context.coherence}%]\n\n`;
    const augmentedMessages = messages.map((message, i) => ({
      role: message.role,
      content: i === messages.length - 1 ? contextPrefix + message.content : message.content,
    }));

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const stream = client.messages.stream({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: augmentedMessages,
    }, { signal: request.signal });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
        }
        controller.close();
      },
      cancel() {
        stream.abort();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Coach unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
