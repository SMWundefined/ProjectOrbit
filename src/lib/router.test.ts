import { describe, expect, it, vi } from 'vitest';
import { clientIpFrom } from './client-ip';
import { createRouter, groqClassifier, parseDecision, type Classifier } from './router';

const ok = { intent: 'about_owner', section: 'projects', navigate: false };

describe('parseDecision', () => {
  it('accepts a valid decision, as an object or a JSON string', () => {
    expect(parseDecision(ok)).toEqual(ok);
    expect(parseDecision(JSON.stringify(ok))).toEqual(ok);
    expect(parseDecision({ ...ok, section: 'none' })).toEqual({ ...ok, section: 'none' });
  });

  it('rejects anything off-schema', () => {
    expect(parseDecision(null)).toBeNull();
    expect(parseDecision('not json')).toBeNull();
    expect(parseDecision({ ...ok, intent: 'smalltalk' })).toBeNull();
    expect(parseDecision({ ...ok, section: 'blog' })).toBeNull();
    expect(parseDecision({ ...ok, navigate: 'yes' })).toBeNull();
    expect(parseDecision({ intent: 'about_owner', section: 'projects' })).toBeNull();
  });

  it('only lets an on-topic request with a destination navigate', () => {
    expect(parseDecision({ ...ok, navigate: true })?.navigate).toBe(true);
    expect(parseDecision({ ...ok, section: 'none', navigate: true })?.navigate).toBe(false);
    expect(parseDecision({ ...ok, intent: 'injection', navigate: true })?.navigate).toBe(false);
    expect(parseDecision({ ...ok, intent: 'off_topic', navigate: true })?.navigate).toBe(false);
  });
});

const classifier = (impl: Classifier['classify']): Classifier => ({ name: 'test', classify: impl });

describe('createRouter', () => {
  it('returns the decision with who decided and how long it took', async () => {
    const route = createRouter(classifier(async () => JSON.stringify(ok)));
    const r = await route('what has he built?');
    expect(r).toMatchObject({ ...ok, by: 'test' });
    expect(typeof r?.ms).toBe('number');
  });

  it('falls back (null) with no classifier, on errors, bad output, and timeouts', async () => {
    expect(await createRouter(null)('hi')).toBeNull();
    expect(await createRouter(classifier(async () => Promise.reject(new Error('503'))))('hi')).toBeNull();
    expect(await createRouter(classifier(async () => '{"intent":"maybe"}'))('hi')).toBeNull();

    const slow = classifier(
      (_q, signal) =>
        new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
    );
    expect(await createRouter(slow, { timeoutMs: 20 })('hi')).toBeNull();
  });

  it('stops calling the provider at the daily cap, and resets the next day', async () => {
    let t = Date.parse('2026-12-29T10:00:00Z');
    const calls = vi.fn(async () => ok);
    const route = createRouter(classifier(calls), { dailyCap: 2, now: () => t });
    expect(await route('a')).not.toBeNull();
    expect(await route('b')).not.toBeNull();
    expect(await route('c')).toBeNull();
    expect(calls).toHaveBeenCalledTimes(2);
    t = Date.parse('2026-12-30T00:00:01Z');
    expect(await route('d')).not.toBeNull();
    expect(calls).toHaveBeenCalledTimes(3);
  });
});

describe('groqClassifier', () => {
  it('asks for strict json_schema output and passes the abort signal through', async () => {
    const create = vi.fn(async () => ({ choices: [{ message: { content: JSON.stringify(ok) } }] }));
    const c = groqClassifier({ chat: { completions: { create } } }, 'openai/gpt-oss-20b', 'Wadood');
    const signal = new AbortController().signal;
    expect(await c.classify('q', signal)).toBe(JSON.stringify(ok));
    const [body, options] = create.mock.calls[0] as unknown as [Record<string, any>, { signal: AbortSignal }];
    expect(body.response_format.type).toBe('json_schema');
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(body.include_reasoning).toBe(false);
    expect(options.signal).toBe(signal);
  });
});

describe('clientIpFrom', () => {
  it('trusts only the last hop (the one CloudFront appended)', () => {
    expect(clientIpFrom('6.6.6.6, 203.0.113.9')).toBe('203.0.113.9');
    expect(clientIpFrom('203.0.113.9')).toBe('203.0.113.9');
    expect(clientIpFrom('spoofed , 198.51.100.4 ')).toBe('198.51.100.4');
    expect(clientIpFrom(null)).toBe('unknown');
    expect(clientIpFrom('')).toBe('unknown');
  });
});
