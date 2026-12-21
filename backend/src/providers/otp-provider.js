/**
 * Provider-neutral OTP adapter contract.
 *
 * This module deliberately ships no SMS integration and never generates,
 * stores, logs, or verifies OTP values locally. A real adapter must be added
 * only after provider onboarding and security review.
 */
const NOT_CONFIGURED = Object.freeze({ status: 'not_configured' });

export function createOtpProvider(provider = null) {
  if (provider === null) {
    return Object.freeze({
      configured: false,
      async requestCode(_input) {
        return NOT_CONFIGURED;
      },
      async verifyCode(_input) {
        return NOT_CONFIGURED;
      }
    });
  }

  if (
    typeof provider !== 'object' ||
    typeof provider.requestCode !== 'function' ||
    typeof provider.verifyCode !== 'function'
  ) {
    throw new TypeError('OTP provider must implement requestCode() and verifyCode()');
  }

  return Object.freeze({
    configured: true,
    async requestCode(input) {
      return provider.requestCode(input);
    },
    async verifyCode(input) {
      return provider.verifyCode(input);
    }
  });
}
