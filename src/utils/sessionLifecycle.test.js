import test from 'node:test';
import assert from 'node:assert/strict';
import { startSessionLifecycle } from './sessionLifecycle.js';
import { subscribePageResume } from './pageResume.js';
import { formatDateTimeWIB } from './dateTimeWIB.js';

const flush = () => new Promise((resolve) => queueMicrotask(resolve));
function setup(send = async () => ({ status: 200 })) {
  const win = new EventTarget();
  const doc = new EventTarget();
  doc.visibilityState = 'visible';
  const calls = [];
  let current = true;
  let unauthorized = 0;
  let tick;
  let cleared = false;
  const stop = startSessionLifecycle({ token: 'jwt', tabId: 'document-1',
    send: (...args) => { calls.push(args); return send(...args); },
    isCurrent: () => current, onUnauthorized: () => { unauthorized += 1; },
    windowTarget: win, documentTarget: doc,
    schedule: (callback, delay) => { assert.equal(delay, 30_000); tick = callback; return 42; },
    unschedule: (id) => { assert.equal(id, 42); cleared = true; },
  });
  return { win, doc, calls, stop, tick: () => tick(),
    stale: () => { current = false; }, unauthorized: () => unauthorized, cleared: () => cleared };
}

test('registers immediately, heartbeats, leaves once with keepalive, resumes after bfcache', async () => {
  const s = setup();
  await flush();
  assert.equal(s.calls[0][0], 'ping');
  s.doc.visibilityState = 'hidden';
  s.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(s.calls.length, 1);
  await s.tick();
  s.win.dispatchEvent(new Event('pagehide'));
  s.win.dispatchEvent(new Event('pagehide'));
  assert.deepEqual(s.calls.at(-1), ['session/leave', { token: 'jwt', tabId: 'document-1', keepalive: true }]);
  const count = s.calls.length;
  await s.tick();
  assert.equal(s.calls.length, count);
  s.win.dispatchEvent(new Event('pageshow'));
  await flush();
  assert.equal(s.calls.at(-1)[0], 'ping');
  s.stop();
  assert.equal(s.cleared(), true);
  const afterStop = s.calls.length;
  s.win.dispatchEvent(new Event('pagehide'));
  s.win.dispatchEvent(new Event('online'));
  assert.equal(s.calls.length, afterStop);
});

test('network errors retain session; online and visible retry; 401 ends current session', async () => {
  let mode = 'offline';
  const s = setup(async () => {
    if (mode === 'offline') throw new Error('offline');
    return { status: 401 };
  });
  await flush();
  assert.equal(s.unauthorized(), 0);
  s.win.dispatchEvent(new Event('online'));
  await flush();
  s.doc.dispatchEvent(new Event('visibilitychange'));
  await flush();
  assert.equal(s.calls.length, 3);
  mode = 'closed';
  await s.tick();
  assert.equal(s.unauthorized(), 1);
  s.stop();
});

test('old token responses and React cleanup cannot close a new session', async () => {
  let resolve;
  const s = setup(() => new Promise((done) => { resolve = done; }));
  s.stale();
  resolve({ status: 401 });
  await flush();
  assert.equal(s.unauthorized(), 0);
  s.win.dispatchEvent(new Event('pagehide'));
  s.stop();
  assert.equal(s.calls.length, 1);
});

test('resume during an outstanding ping sends a fresh heartbeat after it finishes', async () => {
  let resolve;
  let first = true;
  const s = setup(() => {
    if (first) { first = false; return new Promise((done) => { resolve = done; }); }
    return Promise.resolve({ status: 200 });
  });
  s.win.dispatchEvent(new Event('pagehide'));
  s.win.dispatchEvent(new Event('pageshow'));
  resolve({ status: 200 });
  await flush();
  assert.equal(s.calls.at(-1)[0], 'ping');
  assert.equal(s.calls.length, 3);
  s.stop();
});

test('resume refresh is visible-only, throttled to five seconds, and removable', () => {
  const win = new EventTarget();
  const doc = new EventTarget();
  let now = 0;
  let refreshed = 0;
  doc.visibilityState = 'visible';
  const stop = subscribePageResume(() => { refreshed += 1; }, {
    windowTarget: win, documentTarget: doc, now: () => now,
  });
  now = 5000;
  win.dispatchEvent(new Event('focus'));
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(refreshed, 1);
  now = 10000;
  doc.visibilityState = 'hidden';
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(refreshed, 1);
  doc.visibilityState = 'visible';
  win.dispatchEvent(new Event('pageshow'));
  assert.equal(refreshed, 2);
  stop();
  now = 20000;
  win.dispatchEvent(new Event('focus'));
  assert.equal(refreshed, 2);
});

test('timestamps are formatted explicitly in Jakarta including date rollover', () => {
  assert.equal(formatDateTimeWIB('2026-11-13T18:05:00Z'), '14 November 2026, 01:05 WIB');
  assert.equal(formatDateTimeWIB(null), '-');
  assert.equal(formatDateTimeWIB('invalid'), '-');
});
