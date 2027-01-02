// The Weekend Drop read-along box: when it may show, and what a signup or a close remembers. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('./helpers/resolve-ts.mjs', import.meta.url);

const { DROP_BOX_KEY, QUIET_DAYS, boxAllowed, rememberClosed, rememberJoined } = await import('../app/lib/drop-box.ts');

function memoryStore(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(DROP_BOX_KEY, initial);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

const NOW = Date.parse('2027-01-02T12:00:00Z');
const DAY = 86_400_000;

test('the box may show when nothing is stored', () => {
  assert.equal(boxAllowed(null, NOW), true);
});

test('the box never shows after a signup', () => {
  assert.equal(boxAllowed('joined', NOW), false);
  assert.equal(boxAllowed('joined', NOW + 400 * DAY), false);
});

test('a closed box stays away for the quiet days, then may show again', () => {
  const closed = `closed:${new Date(NOW).toISOString()}`;
  assert.equal(boxAllowed(closed, NOW + DAY), false);
  assert.equal(boxAllowed(closed, NOW + (QUIET_DAYS - 1) * DAY), false);
  assert.equal(boxAllowed(closed, NOW + (QUIET_DAYS + 1) * DAY), true);
});

test('a signup on any form is remembered as joined', () => {
  const store = memoryStore();
  rememberJoined(store);
  assert.equal(store.data.get(DROP_BOX_KEY), 'joined');
});

test('closing the box after a signup keeps joined, so it never returns in 30 days', () => {
  const store = memoryStore('joined');
  rememberClosed(store, new Date(NOW));
  assert.equal(store.data.get(DROP_BOX_KEY), 'joined');
  assert.equal(boxAllowed(store.data.get(DROP_BOX_KEY) ?? null, NOW + 31 * DAY), false);
});

test('closing the box without a signup starts the quiet days', () => {
  const store = memoryStore();
  rememberClosed(store, new Date(NOW));
  assert.equal(store.data.get(DROP_BOX_KEY), `closed:${new Date(NOW).toISOString()}`);
  assert.equal(boxAllowed(store.data.get(DROP_BOX_KEY) ?? null, NOW + DAY), false);
});

test('storage that is off or throws never breaks a signup or a close', () => {
  const broken = {
    getItem: () => {
      throw new Error('storage off');
    },
    setItem: () => {
      throw new Error('storage off');
    },
  };
  assert.doesNotThrow(() => rememberJoined(broken));
  assert.doesNotThrow(() => rememberClosed(broken, new Date(NOW)));
  assert.doesNotThrow(() => rememberJoined(undefined));
  assert.doesNotThrow(() => rememberClosed(undefined, new Date(NOW)));
});

test('blocked site storage: reading localStorage throws, and the helpers still never throw', async () => {
  const { browserStore } = await import('../app/lib/drop-box.ts');
  const g = globalThis as unknown as { window?: unknown };
  const had = 'window' in g;
  const before = g.window;
  g.window = {};
  Object.defineProperty(g.window, 'localStorage', {
    get() {
      throw new Error('SecurityError: storage is blocked');
    },
  });
  try {
    assert.equal(browserStore(), undefined);
    assert.doesNotThrow(() => rememberJoined(browserStore()));
    assert.doesNotThrow(() => rememberClosed(browserStore(), new Date(NOW)));
  } finally {
    if (had) g.window = before;
    else delete g.window;
  }
});

test('with no window (server render), there is no store and nothing throws', async () => {
  const { browserStore } = await import('../app/lib/drop-box.ts');
  assert.equal(browserStore(), undefined);
});
