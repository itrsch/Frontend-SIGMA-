import test from 'node:test';
import assert from 'node:assert/strict';
import { readSession } from './authSession.js';

const now = 100000;
const user = { nik: '123', role: 'Super Admin', nama: 'Pengguna' };
const token = (claims) => `header.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.signature`;
const claims = { nik: '123', role: 'IT Support', exp: 200 };

test('rejects missing, malformed, demo, expired and incomplete sessions', () => {
  for (const value of [null, '', 'guest-demo-token', 'a.b.c', token({ ...claims, exp: 100 }), token({ ...claims, exp: '200' }), token({ ...claims, nbf: 500 }), token({ ...claims, role: null })]) {
    assert.equal(readSession(value, user, now), null);
  }
  assert.equal(readSession(token(claims), null, now), null);
  assert.equal(readSession(token(claims), { nik: 'other' }, now), null);
});

test('restores identity using token claims instead of the cached role', () => {
  const session = readSession(token(claims), user, now);
  assert.equal(session.user.role, 'IT Support');
  assert.equal(session.user.nama, user.nama);
  assert.equal(session.expiresAt, 200000);
});
