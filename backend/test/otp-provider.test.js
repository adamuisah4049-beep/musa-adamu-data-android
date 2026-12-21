import test from 'node:test';
import assert from 'node:assert/strict';
import { createOtpProvider } from '../src/providers/otp-provider.js';

test('OTP adapter fails closed when no provider is configured', async () => {
  const provider = createOtpProvider();

  assert.equal(provider.configured, false);
  assert.deepEqual(await provider.requestCode({ phoneE164: '+2348012345678' }), {
    status: 'not_configured'
  });
  assert.deepEqual(await provider.verifyCode({ phoneE164: '+2348012345678', code: '123456' }), {
    status: 'not_configured'
  });
});

test('OTP adapter delegates request and verification to an injected provider', async () => {
  const calls = [];
  const provider = createOtpProvider({
    async requestCode(input) {
      calls.push({ operation: 'request', input });
      return { status: 'accepted', providerReference: 'sandbox-ref-1' };
    },
    async verifyCode(input) {
      calls.push({ operation: 'verify', input });
      return { status: 'verified', providerReference: 'sandbox-ref-1' };
    }
  });

  const request = { phoneE164: '+2348012345678', purpose: 'sign_in' };
  const verification = { phoneE164: '+2348012345678', code: '654321' };

  assert.equal(provider.configured, true);
  assert.deepEqual(await provider.requestCode(request), {
    status: 'accepted',
    providerReference: 'sandbox-ref-1'
  });
  assert.deepEqual(await provider.verifyCode(verification), {
    status: 'verified',
    providerReference: 'sandbox-ref-1'
  });
  assert.deepEqual(calls, [
    { operation: 'request', input: request },
    { operation: 'verify', input: verification }
  ]);
});

test('OTP adapter rejects incomplete provider implementations', () => {
  assert.throws(
    () => createOtpProvider({ requestCode: async () => ({ status: 'accepted' }) }),
    { name: 'TypeError' }
  );
  assert.throws(() => createOtpProvider('not-a-provider'), { name: 'TypeError' });
});
