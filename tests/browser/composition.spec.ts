import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const compatibility = JSON.parse(readFileSync('compatibility.json', 'utf8'));
test.beforeAll(() => {
  const digest=createHash('sha256').update(readFileSync('.cache/ironoxx.js')).digest('hex');
  if (!process.env.SHOWCASE_CANDIDATE) expect(digest).toBe(compatibility.testedProviders[0].frontendSha256);
});
for (const order of ['first','later']) test(`actual official 2.4.1 popup, updates and disconnect (${order})`, async ({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(order==='first'?'/?provider=first':'/');
  await page.waitForFunction(()=>(window as any).demo?.ready);
  const studio=page.locator('snapmaker-u1-showcase-studio');
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  if(order==='later') {
    await expect(studio.getByRole('status')).toContainText('Waiting for official');
    await page.evaluate(()=>(window as any).demo.loadProvider());
  }
  const section=studio.locator('snapmaker-u1-section-card');
  await expect(section).toBeVisible();
  expect(await section.evaluate((el:any)=>el._cfg.device)).toBe('device-1');
  expect(await section.evaluate((el:any)=>el._cfg.show)).toEqual(['motion','climate']);
  const initial=await section.evaluate((el:any)=>el._d.posX);
  expect(initial).toBe(135);
  await page.evaluate(()=>{const d=(window as any).demo;d.hass.states['sensor.renamed_1_machine']={...d.hass.states['sensor.renamed_1_machine'],attributes:{...d.hass.states['sensor.renamed_1_machine'].attributes,values:{...d.hass.states['sensor.renamed_1_machine'].attributes.values,toolhead_position_x:150}}};d.refresh();});
  expect(await section.evaluate((el:any)=>el._d.posX)).toBe(150);
  await studio.getByRole('button',{name:'Filament & heat',exact:true}).click();
  await expect(section).toBeVisible();
  expect(await section.evaluate((el:any)=>el._cfg.show)).toEqual(['toolheads']);
  // Inspect actual upstream cleanup only in the test; native CE lifecycle callbacks are captured at registration.
  const upstream = await section.elementHandle();
  expect(await upstream!.evaluate((el:any)=>el._camTimer !== null)).toBe(true);
  await studio.getByRole('button',{name:'Close controls',exact:true}).click();
  await expect(section).toHaveCount(0);
  expect(await upstream!.evaluate((el:any)=>!el.isConnected && el._camTimer === null && el._dispTimer === null && !el._langOff)).toBe(true);
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(section).toBeVisible();
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
  expect(errors).toEqual([]);
});
test('delayed/missing registration, cancellation and actionable error',async({page})=>{
  await page.goto('/');await page.waitForFunction(()=>(window as any).demo?.ready);
  const studio=page.locator('snapmaker-u1-showcase-studio');
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(studio.getByRole('alert')).toContainText('not registered',{timeout:7000});
  await studio.getByRole('button',{name:'Close controls',exact:true}).click();
  await expect(studio.locator('dialog')).toHaveCount(0);
  await page.evaluate(()=>(window as any).demo.loadProvider());
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(studio.locator('snapmaker-u1-section-card')).toBeVisible();
});
test('duplicate module imports are harmless and full card remains available',async({page})=>{
  await page.goto('/?provider=first');await page.waitForFunction(()=>(window as any).demo?.ready);
  expect(await page.evaluate(async()=>{
    const before=customElements.get('snapmaker-u1-showcase-studio');const duplicateUrl='/showcase.js?duplicate=1';await import(duplicateUrl);
    const wrapper=document.createElement('snapmaker-u1-showcase-official') as any;
    wrapper.setConfig({device:'device-1',full:true});wrapper.hass=(window as any).demo.hass;document.body.append(wrapper);
    return before===customElements.get('snapmaker-u1-showcase-studio') && window.customCards?.filter(c=>c.type==='snapmaker-u1-showcase-studio').length===1;
  })).toBe(true);
  await expect(page.locator('body > snapmaker-u1-showcase-official snapmaker-u1-card-ironoxx')).toBeVisible();
});
