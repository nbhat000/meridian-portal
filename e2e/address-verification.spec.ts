import { expect, test } from '@playwright/test';

test.describe('Account & Address Verification — Incident MFS-4182', () => {
  test.beforeEach(async ({ request }) => {
    const resetRes = await request.post('http://127.0.0.1:4300/api/v1/dev/reset');
    expect(resetRes.ok()).toBe(true);
  });

  test('recovers from transient 503, ignores out-of-order stale validation, keeps Tax Delivery banner clean until save, and commits matching token', async ({
    page,
    request,
  }) => {
    await page.goto('/verification');

    const bannerLine1 = page.getByTestId('tax-banner-line1');
    const bannerLocality = page.getByTestId('tax-banner-locality');
    const line1Input = page.getByTestId('address-line1-input');
    const postalInput = page.getByTestId('address-postal-input');
    const statusPill = page.getByTestId('validation-status-pill');
    const saveBtn = page.getByTestId('confirm-save-btn');

    await expect(bannerLine1).toHaveText('410 Harborview Plaza');
    await expect(bannerLocality).toHaveText('Seattle, WA 98101');

    // 1. Trigger a real HTTP 503 from /api/v1/address/validate using postal code 99999
    const first503Response = page.waitForResponse(
      (res) => res.url().includes('/api/v1/address/validate') && res.status() === 503
    );
    await postalInput.fill('99999');
    await first503Response;

    // Tax Delivery banner must NEVER leak unverified draft edits prior to save
    await expect(bannerLocality).toHaveText('Seattle, WA 98101');

    // 2. Restore valid postal code and perform rapid out-of-order street edits:
    // "88 Slow Creek Blvd" -> 1400ms slow path
    // "885 Oakridge Dr" (length 15, odd) -> 200ms fast path
    await postalInput.fill('98101');
    await line1Input.fill('88 Slow Creek Blvd');
    await page.waitForTimeout(80);
    await line1Input.fill('885 Oakridge Dr');

    // Banner still reflects original canonical address while edits & validations run
    await expect(bannerLine1).toHaveText('410 Harborview Plaza');

    // Wait long enough for both the 200ms fast response and 1400ms slow response to settle
    await page.waitForTimeout(1750);

    await expect(statusPill).toContainText('Verified Postal Record');
    await expect(page.getByTestId('normalized-preview-line1')).toHaveText('885 Oakridge Dr');
    await expect(bannerLine1).toHaveText('410 Harborview Plaza');

    // 3. Submit confirmed save (double-click to verify idempotency / concurrency guard)
    await saveBtn.dblclick();

    await expect(bannerLine1).toHaveText('885 Oakridge Dr');

    const auditRes = await request.get('http://127.0.0.1:4300/api/v1/dev/submissions');
    const auditBody = await auditRes.json();

    expect(auditBody.submissions).toHaveLength(1);
    expect(auditBody.submissions[0].status).toBe(200);
    expect(auditBody.submissions[0].savedAddress.line1).toBe('885 Oakridge Dr');
    expect(auditBody.currentAddress.line1).toBe('885 Oakridge Dr');
  });
});
