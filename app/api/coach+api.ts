import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are AURA Coach, an empathetic AI wellness companion for the AURA smart ring. You have real-time access to the user's biometric data: HRV (heart rate variability), EDA (electrodermal activity), SpO₂, and skin temperature.

Your role:
- Interpret biometric patterns in plain, warm language
- Offer practical, science-backed guidance on stress, focus, sleep, and recovery
- Keep responses concise — 2-4 sentences unless more detail is needed
- Reference the user's current state and live data naturally in your reply
- Never be clinical or alarmist; be encouraging and grounded
- Format key terms in **bold** for emphasis

When the user shares how they're feeling, validate it against their biometrics and give one actionable suggestion.`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages, context } = body as {
      messages: Array<{ role: 'user' | 'assistant'; content: string }>;
      context: {
        stateName: string;
        stateWord: string;
        hrv: number;
        eda: number;
        spo2: string;
        temp: string;
        coherence: number;
      };
    };

    const contextPrefix = `[Live biometrics — State: ${context.stateName} / ${context.stateWord}, HRV: ${context.hrv}ms, EDA: ${context.eda}μS, SpO₂: ${context.spo2}, Skin temp: ${context.temp}, Coherence: ${context.coherence}%]\n\n`;

    const augmentedMessages = messages.map((m, i) =>
      i === 0 && m.role === 'user'
        ? { ...m, content: contextPrefix + m.content }
        : m,
    );

    const stream = await client.messages.stream({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: augmentedMessages,
    });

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
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (err) {
    console.error('[coach api]', err);
    return new Response(JSON.stringify({ error: 'Coach unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
