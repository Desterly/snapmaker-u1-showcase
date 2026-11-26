import { test, expect } from './test';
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

test('multiple printers keep the selected device in live material and official popup',async({page})=>{
  await page.goto('/?provider=first');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.evaluate(()=>{
    const d=(window as any).demo;const h={...d.hass,...d.fixture(2)};
    h.states['sensor.renamed_2_machine'].attributes.values.toolhead_position_x=222;
    h.states['sensor.renamed_2_filaments'].attributes.head_states=['parked','parked','active','parked'];
    h.states['sensor.renamed_2_filaments'].attributes.active_head=3;
    const card=document.querySelector('snapmaker-u1-showcase-studio') as any;card.setConfig({device:'device-2'});card.hass=h;
  });
  const studio=page.locator('snapmaker-u1-showcase-studio');await expect(studio.locator('[data-axis=x]')).toContainText('222');
  await expect(studio.locator('.tool.mounted')).toContainText('T2');
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  const section=studio.locator('snapmaker-u1-section-card');await expect(section).toBeVisible();
  expect(await section.evaluate((el:any)=>el._cfg.device)).toBe('device-2');
  expect(await section.evaluate((el:any)=>el._d.posX)).toBe(222);
});
test('late registry metadata applies the newest HA state without extra requests',async({page})=>{
  await page.goto('/');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.evaluate(()=>{
    const d=(window as any).demo;d.registryReads=0;
    const registry=d.hass.entities;const h={...d.hass,entities:undefined,connection:{},callWS:()=>{d.registryReads++;return new Promise(resolve=>d.resolveRegistry=()=>resolve(Object.values(registry)));}};
    const card=document.createElement('snapmaker-u1-showcase-studio') as any;card.id='late';card.setConfig({device:'device-1'});card.hass=h;document.body.append(card);
    h.states={...h.states,'sensor.renamed_1_machine':{...h.states['sensor.renamed_1_machine'],attributes:{...h.states['sensor.renamed_1_machine'].attributes,values:{...h.states['sensor.renamed_1_machine'].attributes.values,toolhead_position_x:177}}}};
    card.hass={...h};d.resolveRegistry();
  });
  await expect(page.locator('#late [data-axis=x]')).toContainText('177');
  expect(await page.evaluate(()=>(window as any).demo.registryReads)).toBe(1);
});

test('camera transport policy and actual upstream MJPEG cleanup are enforced',async({page})=>{
  await page.goto('/?provider=first');await page.waitForFunction(()=>(window as any).demo?.ready);
  const studio=page.locator('snapmaker-u1-showcase-studio');
  await studio.evaluate((el:any)=>el.setConfig({device:'device-1',popup:{controls:['stage']}}));
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  const section=studio.locator('snapmaker-u1-section-card');await expect(section).toBeVisible();
  expect(await section.evaluate((el:any)=>({rtc:el._cfg.camera_webrtc,ha:el._cfg.camera_ha_stream,rtcWanted:el._rtcWanted(),haWanted:el._hsWanted({attributes:{supported_features:2}})}))).toEqual({rtc:'off',ha:'off',rtcWanted:false,haWanted:false});
  // Simulate only the held image resource, then exercise the real upstream disconnect path.
  await section.evaluate((el:any)=>{const img=new Image();img.onload=()=>{};img.onerror=()=>{};el._streamImg=img;(window as any).heldImage=img;});
  await studio.getByRole('button',{name:'Close controls',exact:true}).click();
  expect(await page.evaluate(()=>{const img=(window as any).heldImage;return img.src.startsWith('data:image/') && img.onload===null && img.onerror===null;})).toBe(true);
});

test('closing during delayed registration cancels pending creation',async({page})=>{
  await page.goto('/');await page.waitForFunction(()=>(window as any).demo?.ready);
  const studio=page.locator('snapmaker-u1-showcase-studio');
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(studio.getByRole('status')).toContainText('Waiting for official');
  await studio.getByRole('button',{name:'Close controls',exact:true}).click();
  await page.evaluate(()=>(window as any).demo.loadProvider());
  await expect(studio.locator('dialog')).toHaveCount(0);await expect(studio.locator('snapmaker-u1-section-card')).toHaveCount(0);
  await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();await expect(studio.locator('snapmaker-u1-section-card')).toBeVisible();
});
for(const width of [360,768,1440])test(`actual official popup is responsive at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/?provider=first');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.getByRole('button',{name:'Toggle theme'}).click();
  const studio=page.locator('snapmaker-u1-showcase-studio');await studio.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(studio.locator('snapmaker-u1-section-card')).toBeVisible();
  expect(await studio.locator('dialog').evaluate(el=>el.getBoundingClientRect().width<=innerWidth)).toBe(true);
  await page.screenshot({path:`artifacts/screenshots/popup-${width}.png`,fullPage:true});
});
