import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { POST } from '../app/api/coach+api.ts';

const realFetch = globalThis.fetch;
const config = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://auth.example.test',
  EXPO_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
  ANTHROPIC_API_KEY: 'test-llm-key',
};
const original = Object.fromEntries(Object.keys(config).map((key) => [key, process.env[key]]));
const context = { stateName: 'Amber', stateWord: 'Focus', hrv: 68, eda: 0.4, spo2: '98%', temp: '36.8°', coherence: 78 };
const body = { context, messages: [{ role: 'user', content: 'Explain this demo.' }] };
const calls = [];

function request(token, payload = body) {
  return new Request('https://app.example.test/api/coach', {
    method: 'POST',
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    body: JSON.stringify(payload),
  });
}

beforeEach(() => {
  Object.assign(process.env, config);
  calls.length = 0;
  globalThis.fetch = async (input, options) => {
    const req = new Request(input, options);
    calls.push(req.url);
    if (req.url === config.EXPO_PUBLIC_SUPABASE_URL + '/auth/v1/user') {
      if (req.headers.get('authorization') !== 'Bearer test-session') {
        return Response.json({ message: 'Invalid session' }, { status: 401 });
      }
      return Response.json({ id: 'test-user', aud: 'authenticated', app_metadata: {}, user_metadata: {} });
    }
    assert.equal(req.url, 'https://api.anthropic.com/v1/messages');
    const sent = await req.json();
    assert.match(sent.messages.at(-1).content, /Simulated ring readings/);
    assert.match(sent.messages.at(-1).content, /Explain this demo/);
    assert.equal(req.headers.get('authorization'), null);
    const events = [
      { type: 'message_start', message: { id: 'test-msg', type: 'message', role: 'assistant', model: 'test', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 } } },
      { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
      { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Demo reply.' } },
      { type: 'content_block_stop', index: 0 },
      { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 2 } },
      { type: 'message_stop' },
    ];
    return new Response(events.map((event) => 'event: ' + event.type + '\ndata: ' + JSON.stringify(event) + '\n\n').join(''), { headers: { 'content-type': 'text/event-stream' } });
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('missing credentials are rejected before any fetch', async () => {
  assert.equal((await POST(request())).status, 401);
  assert.equal(calls.length, 0);
});

test('missing auth configuration fails closed', async () => {
  delete process.env.EXPO_PUBLIC_SUPABASE_URL;
  assert.equal((await POST(request('test-session'))).status, 503);
  assert.equal(calls.length, 0);
});

test('a rejected session never reaches the model', async () => {
  assert.equal((await POST(request('expired'))).status, 401);
  assert.equal(calls.length, 1);
});

test('malformed or oversized history is rejected before a model request', async () => {
  for (const invalid of [{ messages: [], context }, { ...body, context: {} }, { ...body, messages: Array(21).fill(body.messages[0]) }]) {
    assert.equal((await POST(request('test-session', invalid))).status, 400);
  }
  assert.equal(calls.length, 3);
});

test('a verified session streams a response using simulated data', async () => {
  const response = await POST(request('test-session'));
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'Demo reply.');
  assert.equal(calls.length, 2);
});
