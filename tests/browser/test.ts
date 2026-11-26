import { test as base, expect } from '@playwright/test';
// Actual provider code runs only against our loopback fixture server. No printer/remote requests.
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      return url.origin === 'http://127.0.0.1:4173' && ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort('blockedbyclient');
    });
    await use(context);
  }
});
export { expect };
