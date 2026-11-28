import { test, expect } from './test';
import { readFile } from 'node:fs/promises';
test.beforeEach(async({page})=>{await page.goto('/?provider=first');await page.waitForFunction(()=>(window as any).demo?.ready);});
test('native strategy registers, generates all layouts and composes actual official panels',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const result=await page.evaluate(async()=>{
    const strategy=customElements.get('ll-strategy-dashboard-snapmaker-u1-showcase') as any;
    const outputs=[];
    for(const layout of ['full','minimal','maintenance'])outputs.push(await strategy.generate({device:'device-1',layout,dashboard_style:'standard'},(window as any).demo.hass));
    const full=outputs[0];
    for(const config of full.views.flatMap((v:any)=>v.sections.flatMap((s:any)=>s.cards)).filter((c:any)=>c.type==='custom:snapmaker-u1-showcase-official')){
      const element=document.createElement('snapmaker-u1-showcase-official') as any;element.setConfig(config);element.hass=(window as any).demo.hass;document.body.append(element);
    }
    return {registered:window.customStrategies?.filter(s=>s.type==='snapmaker-u1-showcase').length,required:strategy.configRequired,dependencies:strategy.registryDependencies,outputs};
  });
  expect(result.registered).toBe(1);expect(result.required).toBe(true);expect(result.dependencies).toEqual(['entities','devices']);
  expect(result.outputs.map(o=>o.views[0].title)).toEqual(['Overview','Overview','Workshop']);
  await expect(page.locator('body > snapmaker-u1-showcase-official snapmaker-u1-section-card')).toHaveCount(15);
  await expect(page.locator('body > snapmaker-u1-showcase-official snapmaker-u1-card-ironoxx')).toBeVisible();
  expect(errors).toEqual([]);
});
test('strategy visual editor changes options, orders popups and exports a user-owned snapshot',async({page})=>{
  await page.evaluate(()=>{const strategy=customElements.get('ll-strategy-dashboard-snapmaker-u1-showcase') as any;const editor=strategy.getConfigElement();editor.setConfig({type:'custom:snapmaker-u1-showcase',device:'device-1'});editor.hass=(window as any).demo.hass;editor.addEventListener('config-changed',(e:any)=>(window as any).lastConfig=e.detail.config);document.body.append(editor);});
  const editor=page.locator('snapmaker-u1-showcase-strategy-editor');
  await editor.getByLabel('Dashboard layout',{exact:true}).selectOption('minimal');
  await editor.getByLabel('Visualization',{exact:true}).selectOption('cutaway');
  await editor.getByLabel('Add controls section',{exact:true}).selectOption('toolheads');
  await editor.getByRole('button',{name:'Move controls toolheads up',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).lastConfig.popup.controls)).toEqual(['motion','toolheads','climate']);
  const downloadEvent=page.waitForEvent('download');await editor.getByRole('button',{name:'Download editable dashboard'}).click();
  const download=await downloadEvent;const snapshot=JSON.parse(await readFile((await download.path())!,'utf8'));
  expect(snapshot.strategy).toBeUndefined();expect(snapshot.views[0].sections[0].cards[0]).toMatchObject({device:'device-1',visualization:'cutaway',layout:'minimal'});
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
});
test('missing HA helpers produces an actionable error and recovers on retry',async({page})=>{
  await page.evaluate(()=>{(window as any).savedHelpers=window.loadCardHelpers;delete window.loadCardHelpers;});
  const studio=page.locator('snapmaker-u1-showcase-studio');await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(studio.getByRole('alert')).toContainText('card helpers are unavailable');
  await page.evaluate(()=>{window.loadCardHelpers=(window as any).savedHelpers;});
  await studio.getByRole('button',{name:'Retry',exact:true}).click();await expect(studio.locator('snapmaker-u1-section-card')).toBeVisible();
  await page.keyboard.press('Escape');await expect(studio.locator('dialog')).toHaveCount(0);
});
test('preview disables modal and a disconnected wrapper reconnects cleanly',async({page})=>{
  const studio=page.locator('snapmaker-u1-showcase-studio');
  await studio.evaluate((el:any)=>{el.preview=true;});await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();await expect(studio.locator('dialog')).toHaveCount(0);
  await page.evaluate(()=>{const el=document.createElement('snapmaker-u1-showcase-official') as any;el.setConfig({device:'device-1',sections:['stage']});el.hass=(window as any).demo.hass;(window as any).reconnect=el;document.body.append(el);});
  const official=page.locator('body > snapmaker-u1-showcase-official snapmaker-u1-section-card');await expect(official).toBeVisible();
  const first=await official.elementHandle();
  await page.evaluate(()=>{const el=(window as any).reconnect;el.remove();document.body.append(el);});await expect(official).toBeVisible();
  expect(await first!.evaluate((el:any)=>el._camTimer===null && !el.isConnected)).toBe(true);
});
