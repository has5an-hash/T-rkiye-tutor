import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword,verifyPassword,normalizeEmail,tokenHash } from '../lib/identity.mjs';
test('passwords are salted and verified; malformed hashes fail closed',async()=>{
  const password='local-example-password';
  const a=await hashPassword(password),b=await hashPassword(password);
  assert.notEqual(a,b);assert.ok(await verifyPassword(password,a));
  assert.equal(await verifyPassword('wrong',a),false);
  assert.equal(await verifyPassword(password,'bad'),false);
  await assert.rejects(hashPassword('short'));
});
test('emails and session token format are validated',()=>{
  assert.equal(normalizeEmail(' USER@Example.COM '),'user@example.com');
  assert.throws(()=>normalizeEmail('invalid'));
  assert.equal(tokenHash('bad'),null);
  assert.match(tokenHash('a'.repeat(43)),/^[0-9a-f]{64}$/);
});
