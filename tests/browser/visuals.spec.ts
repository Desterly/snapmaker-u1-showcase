import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => { await page.goto('/'); await page.waitForFunction(() => (window as any).demo?.ready); });
test('both visualizations receive live updates and odometer re-enables', async ({ page }) => {
  const studio = page.locator('snapmaker-u1-showcase-studio');
  await expect(studio.locator('[data-axis=x]')).toContainText('135');
  await expect(studio.locator('.odometer')).toContainText('61');
  await page.evaluate(() => { const d = (window as any).demo; d.hass.states['sensor.renamed_1_machine'] = {...d.hass.states['sensor.renamed_1_machine'], attributes:{...d.hass.states['sensor.renamed_1_machine'].attributes,values:{...d.hass.states['sensor.renamed_1_machine'].attributes.values,toolhead_position_x:99}}}; d.refresh(); });
  await expect(studio.locator('[data-axis=x]')).toContainText('99');
  await page.evaluate(() => (document.querySelector('snapmaker-u1-showcase-studio') as any).setConfig({show_odometer:false}));
  await expect(studio.locator('.odometer')).toHaveCount(0);
  await page.evaluate(() => (document.querySelector('snapmaker-u1-showcase-studio') as any).setConfig({show_odometer:true}));
  await expect(studio.locator('.odometer')).toBeVisible();
  await expect(page.locator('snapmaker-u1-showcase-cutaway svg')).toHaveAttribute('viewBox','0 0 640 372');
});
test('offline preserves metadata, hides live position, and shows a clear notice', async ({ page }) => {
  await page.evaluate(() => { const d = (window as any).demo; d.hass.states['sensor.renamed_1_filaments'].attributes.live=false; d.refresh(); });
  const studio = page.locator('snapmaker-u1-showcase-studio');
  await expect(studio.locator('[data-axis=x]')).toContainText('—');
  await expect(studio.locator('.state')).toContainText('Offline');
  await expect(studio.locator('.material').first()).toContainText('PLA');
});
test('native editor emits validated configuration and displays available printers', async ({ page }) => {
  await page.evaluate(() => { const el=document.createElement('snapmaker-u1-showcase-editor') as any; el.setConfig({}); el.hass=(window as any).demo.hass; el.addEventListener('config-changed',(e:any)=>(window as any).lastConfig=e.detail.config); document.body.append(el); });
  const editor=page.locator('snapmaker-u1-showcase-editor');
  await expect(editor.getByLabel('Printer')).toContainText('Workshop 1');
  await editor.getByLabel('Visualization',{exact:true}).selectOption('cutaway');
  expect(await page.evaluate(() => (window as any).lastConfig.visualization)).toBe('cutaway');
  await editor.getByLabel('X max',{exact:true}).fill('-1'); await editor.getByLabel('X max',{exact:true}).dispatchEvent('change');
  await expect(editor.getByRole('alert')).toContainText('X limits');
});
for(const width of [360,768,1440]) test(`responsive vectors and theme at ${width}px`, async ({page})=>{
  await page.setViewportSize({width,height:1100});
  await expect(page.locator('snapmaker-u1-showcase-studio svg')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('body')).toHaveClass('dark');
  await page.screenshot({path:`artifacts/screenshots/preview-${width}.png`,fullPage:true});
});
