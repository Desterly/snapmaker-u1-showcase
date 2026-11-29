import { test, expect } from './test';
for(const width of [360,768,1440])test(`Showcase workspace at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1100});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  const layout=page.locator('snapmaker-u1-showcase-layout');
  await expect(layout.getByRole('heading',{name:'U1 Showcase',exact:true})).toBeVisible();
  const photo=layout.locator('snapmaker-u1-showcase-studio .photo img');
  await expect(photo).toBeVisible();
  await expect.poll(()=>photo.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(1536);
  await expect(layout.locator('.progress-number')).toContainText('74.1');
  await expect(layout.locator('.filename')).toContainText('Workshop_sample');
  await expect(layout.locator('snapmaker-u1-section-card')).toHaveCount(5);
  expect(await layout.locator('.surface').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(17, 17, 17)');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===1440){
    const positions=await layout.locator('.hero, .camera, .job').evaluateAll(elements=>elements.map(el=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,width:el.getBoundingClientRect().width})));
    expect(positions).toHaveLength(3);expect(Math.max(...positions.map(p=>p.y))-Math.min(...positions.map(p=>p.y))).toBeLessThan(2);
    expect(Math.max(...positions.map(p=>p.width))-Math.min(...positions.map(p=>p.width))).toBeLessThan(2);
    const filaments=await layout.locator('.lower.toolheads').boundingBox(), safety=await layout.locator('.lower.safety').boundingBox();
    expect(safety!.x).toBeGreaterThan(filaments!.x+filaments!.width);
    expect(Math.abs(safety!.y-filaments!.y)).toBeLessThan(2);
  }
  await page.screenshot({path:`artifacts/screenshots/workspace-${width}.png`,fullPage:true});
  if(width===1440){await layout.evaluate((el:any)=>el.setConfig({device:'device-1',printer_image:''}));await expect(layout.locator('snapmaker-u1-showcase-studio .photo')).toHaveCount(0);await page.screenshot({path:'artifacts/screenshots/workspace-vector-1440.png',fullPage:true});}
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);expect(errors).toEqual([]);
});
test('workspace job and material controls preserve selection, updates and disconnect cleanup',async({page})=>{
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  const layout=page.locator('snapmaker-u1-showcase-layout');
  await page.evaluate(()=>{const d=(window as any).demo;d.hass.states['sensor.renamed_1_machine'].attributes.values.progress=81.2;d.hass.states['sensor.renamed_1_machine'].attributes.values.toolhead_position_x=99;d.refresh();});
  await expect(layout.locator('.progress-number')).toContainText('81.2');await expect(layout.locator('[data-axis=x]')).toContainText('99');
  await layout.getByRole('button',{name:'Open official job controls'}).click();
  const dialog=layout.getByRole('dialog',{name:'Official job controls'});await expect(dialog.locator('snapmaker-u1-section-card')).toBeVisible();
  expect(await dialog.locator('snapmaker-u1-section-card').evaluate((el:any)=>el._cfg.device)).toBe('device-1');
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
  const hero=layout.locator('snapmaker-u1-showcase-studio');await hero.getByRole('button',{name:'Open printer controls',exact:true}).click();
  await expect(hero.locator('snapmaker-u1-section-card')).toBeVisible();await page.keyboard.press('Escape');
  const camera=await layout.locator('.camera snapmaker-u1-section-card').elementHandle();expect(await camera!.evaluate((el:any)=>!!el._camTimer)).toBe(true);
  await layout.evaluate(el=>el.remove());expect(await camera!.evaluate((el:any)=>el._camTimer===null)).toBe(true);
});
test('image failure falls back to vector and light appearance remains usable',async({page})=>{
  await page.goto('/?provider=first&workspace=1&appearance=light');await page.waitForFunction(()=>(window as any).demo?.ready);
  const layout=page.locator('snapmaker-u1-showcase-layout');
  await layout.evaluate((el:any)=>el.setConfig({device:'device-1',appearance:'light',printer_image:'/missing-studio-image.png'}));
  await expect(layout.locator('snapmaker-u1-showcase-studio .photo')).toHaveCount(0);
  await expect(layout.locator('snapmaker-u1-showcase-studio svg')).toBeVisible();
  expect(await layout.locator('.surface').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(245, 244, 242)');
  await page.evaluate(()=>{const d=(window as any).demo;d.hass.states['sensor.renamed_1_filaments'].attributes.live=false;d.refresh();});
  await expect(layout.locator('.status-cluster')).toContainText('Offline');await expect(layout.locator('.progress-number')).toContainText('—');
});
test('workspace supports Cutaway and reduced panels through visual configuration',async({page})=>{
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  const layout=page.locator('snapmaker-u1-showcase-layout');
  await layout.evaluate((el:any)=>el.setConfig({device:'device-1',visualization:'cutaway',panels:['job'],density:'comfortable'}));
  await expect(layout.locator('snapmaker-u1-showcase-cutaway svg')).toHaveAttribute('viewBox','0 0 640 372');
  await expect(layout.locator('.camera')).toHaveCount(0);await expect(layout.locator('.lower')).toHaveCount(1);await expect(layout.getByRole('heading',{name:'Safety',exact:true})).toBeVisible();
  await expect(layout.locator('.job')).toBeVisible();
  await page.evaluate(()=>{const el=document.createElement('snapmaker-u1-showcase-editor') as any;el.setConfig({});el.hass=(window as any).demo.hass;el.addEventListener('config-changed',(e:any)=>(window as any).editorConfig=e.detail.config);document.body.append(el);});
  const editor=page.locator('snapmaker-u1-showcase-editor');
  await editor.getByLabel('Dashboard presentation',{exact:true}).selectOption('standard');
  await editor.getByLabel('Card density',{exact:true}).selectOption('comfortable');
  await editor.getByLabel('Studio image URL',{exact:true}).fill('/local/my-printer.png');await editor.getByLabel('Studio image URL',{exact:true}).dispatchEvent('change');
  expect(await page.evaluate(()=>(window as any).editorConfig)).toMatchObject({dashboard_style:'standard',density:'comfortable',printer_image:'/local/my-printer.png'});
});

test('workspace moves the official stop to Safety and preserves its confirmation and offline state',async({page})=>{
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  const layout=page.locator('snapmaker-u1-showcase-layout');
  const safety=layout.locator('.safety'), stop=safety.getByRole('button',{name:'Emergency stop',exact:true});
  await expect(stop).toBeVisible();
  await expect(layout.locator('.camera').getByRole('button',{name:'Emergency stop',exact:true})).toHaveCount(0);
  await expect(layout.getByRole('button',{name:'Emergency stop',exact:true})).toHaveCount(1);
  await expect(safety.locator('snapmaker-u1-section-card')).toHaveCount(1);
  // Only public configuration: empty sections, scroll layout and original provider safety UI.
  expect(await safety.locator('snapmaker-u1-section-card').evaluate((el:any)=>({show:el._cfg.show,layout:el._cfg.layout,stop:el._cfg.emergency_stop,device:el._cfg.device}))).toEqual({show:[],layout:'scroll',stop:'show',device:'device-1'});
  await stop.click();
  const dialog=safety.getByRole('dialog');await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Klipper');
  await dialog.getByRole('button',{name:'Cancel',exact:true}).click();await expect(dialog).not.toBeVisible();
  await stop.focus();await page.keyboard.press('Enter');await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
  await page.evaluate(()=>{const d=(window as any).demo;d.hass.states['sensor.renamed_1_filaments'].attributes.live=false;d.hass.states['binary_sensor.renamed_1_live'].state='off';const id='sensor.renamed_1_machine';d.onlineMachine=d.hass.states[id];d.hass.states[id]={...d.onlineMachine,attributes:{...d.onlineMachine.attributes,values:{}}};d.refresh();});
  await expect(stop).toHaveCount(0);await expect(safety).toContainText('Printer unreachable');
  await page.evaluate(()=>{const d=(window as any).demo;d.hass.states['sensor.renamed_1_filaments'].attributes.live=true;d.hass.states['binary_sensor.renamed_1_live'].state='on';d.hass.states['sensor.renamed_1_machine']=d.onlineMachine;d.refresh();});
  await expect(stop).toBeVisible();
  await page.evaluate(()=>{const d=(window as any).demo;const fixture=d.fixture(2);Object.assign(d.hass.states,fixture.states);d.hass.entities=fixture.entities;d.hass.devices=fixture.devices;d.refresh();});
  await layout.evaluate((el:any)=>el.setConfig({device:'device-2',panels:['job']}));
  await expect.poll(()=>safety.locator('snapmaker-u1-section-card').evaluate((el:any)=>el._cfg.device)).toBe('device-2');
  await expect(stop).toBeVisible();
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
});
