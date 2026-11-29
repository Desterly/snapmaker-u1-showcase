import { test, expect } from './test';
import type { Page } from '@playwright/test';
const cameraFrame = (page: Page) => page.locator('snapmaker-u1-showcase-layout .camera iframe');
const cameraCard = (page: Page) => page.frameLocator('snapmaker-u1-showcase-layout .camera iframe').locator('snapmaker-u1-section-card');

async function openNative(page: Page) {
  await page.goto('/?provider=first&workspace=1');
  await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.locator('snapmaker-u1-showcase-layout').evaluate((el:any)=>el.setConfig({device:'device-1',camera:{mode:'webrtc'},printer_image:'/studio-reference.png'}));
  await expect(cameraFrame(page)).toBeVisible();
  await expect(cameraCard(page)).toBeVisible();
}
async function instrumentPeers(page: Page) {
  await page.context().addInitScript(()=>{
    const native=window.RTCPeerConnection;(window as any).testPeers=[];
    window.RTCPeerConnection=new Proxy(native,{construct(target,args){const pc=Reflect.construct(target,args);(window as any).testPeers.push(pc);return pc;}});
  });
}
async function preparePeers(page: Page, defer=false) {
  await instrumentPeers(page);
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.evaluate(async(defer)=>{
    const d=(window as any).demo;d.signaling=[];
    const source=new RTCPeerConnection({iceServers:[]});source.addTransceiver('video',{direction:'sendonly'});
    await source.setLocalDescription(await source.createOffer());d.testSender=source;
    const offer={type:'offer',sdp:source.localDescription!.sdp,id:'local-test-session',iceServers:[]};
    d.hass.callApi=async(method:string,path:string,body:any)=>{
      d.signaling.push({method,path,type:body.type});
      if(body.type==='request')return defer?new Promise(resolve=>d.resolveOffer=()=>resolve(offer)):offer;
      return {};
    };
    d.hass.states['sensor.renamed_1_files'].attributes.webrtc=true;
    (document.querySelector('snapmaker-u1-showcase-layout') as any).setConfig({device:'device-1',camera:{mode:'webrtc'},printer_image:'/studio-reference.png'});
    d.refresh();
  },defer);
}
const waitForPeer = async(page: Page) => expect.poll(()=>cameraFrame(page).evaluate((el:any)=>el.contentWindow.testPeers?.length ?? 0)).toBe(1);
const holdReceiver = async(page: Page) => cameraFrame(page).evaluate((el:any)=>{
  (window as any).receiver=el.contentWindow.testPeers[0];(window as any).cameraWindow=el.contentWindow;
});
async function expectDisposed(page: Page) {
  const state=await page.evaluate(()=>{
    let peer:string;
    try {peer=(window as any).receiver.connectionState;} catch {peer='unavailable';}
    return {peer,frameClosed:(window as any).cameraWindow.closed};
  });
  expect(state.frameClosed).toBe(true);
  // Firefox invalidates cross-realm DOM wrappers once the frame is destroyed.
  expect(['closed','unavailable']).toContain(state.peer);
}

for (const appearance of ['dark', 'light', 'theme'] as const) {
  test(`native camera paints the ${appearance} surface inside a dark HA page`, async ({page}) => {
    await page.goto('/?provider=first&workspace=1');
    await page.waitForFunction(() => (window as any).demo?.ready);
    await page.evaluate(appearance => {
      // HA declares a dark color scheme; a transparent, light-scheme srcdoc
      // otherwise gets an opaque white browser canvas behind the controls.
      document.documentElement.style.colorScheme = 'dark';
      document.body.style.setProperty('--ha-card-background', '#283342');
      (document.querySelector('snapmaker-u1-showcase-layout') as any).setConfig({
        device: 'device-1', appearance, camera: {mode: 'webrtc'}, printer_image: ''
      });
    }, appearance);
    await expect(cameraCard(page).getByRole('button', {name: 'Pause', exact: true})).toBeVisible();
    const frame = page.frameLocator('snapmaker-u1-showcase-layout .camera iframe');
    await page.locator('snapmaker-u1-showcase-layout .camera').screenshot({path: `artifacts/screenshots/native-camera-${appearance}-ha-dark.png`});
    const background = appearance === 'dark' ? 'rgb(28, 28, 28)' : appearance === 'light' ? 'rgb(255, 255, 255)' : 'rgb(40, 51, 66)';
    await expect(frame.locator('html')).toHaveCSS('background-color', background);
    await expect(frame.locator('body')).toHaveCSS('background-color', background);
    expect(await page.evaluate(() => (window as any).demo.serviceCalls)).toEqual([]);
  });
}


test('native camera loads actual provider in a separate realm with fallback and live updates',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await openNative(page);
  const card=cameraCard(page);
  expect(await card.evaluate((el:any)=>({device:el._cfg.device,show:el._cfg.show,rtc:el._cfg.camera_webrtc,ha:el._cfg.camera_ha_stream}))).toEqual({device:'device-1',show:['stage'],rtc:'auto',ha:'off'});
  await expect(card.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await expect(card.getByRole('button',{name:'Emergency stop',exact:true})).toHaveCount(0);
  await expect(page.locator('snapmaker-u1-showcase-layout .safety').getByRole('button',{name:'Emergency stop',exact:true})).toBeVisible();
  await page.evaluate(()=>{const d=(window as any).demo;const old=d.hass.states['sensor.renamed_1_machine'];d.hass.states={...d.hass.states,'sensor.renamed_1_machine':{...old,attributes:{...old.attributes,values:{...old.attributes.values,progress:82}}}};d.refresh();});
  await expect.poll(()=>card.evaluate((el:any)=>el._d.progress)).toBe(82);
  expect(errors).toEqual([]);expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
});
test('actual native signaling creates a real receiver; removing the workspace closes its peer',async({page})=>{
  await preparePeers(page);await waitForPeer(page);
  await expect.poll(()=>page.evaluate(()=>(window as any).demo.signaling.some((s:any)=>s.type==='answer'))).toBe(true);
  expect(await page.evaluate(()=>(window as any).demo.signaling[0])).toMatchObject({method:'POST',path:'snapmaker_u1_card/webrtc/entry-1',type:'request'});
  await holdReceiver(page);await page.locator('snapmaker-u1-showcase-layout').evaluate(el=>el.remove());
  await expectDisposed(page);
  await page.evaluate(()=>(window as any).demo.testSender.close());
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
});
test('preview and transport change unload the frame and close active peers',async({page})=>{
  await preparePeers(page);await waitForPeer(page);await holdReceiver(page);
  const wrapper=page.locator('snapmaker-u1-showcase-layout .camera snapmaker-u1-showcase-official');
  await wrapper.evaluate((el:any)=>el.preview=true);
  await expect(cameraFrame(page)).toHaveCount(0);
  await expectDisposed(page);
  await wrapper.evaluate((el:any)=>el.preview=false);await expect(cameraFrame(page)).toBeVisible();
  await page.locator('snapmaker-u1-showcase-layout').evaluate((el:any)=>el.setConfig({device:'device-1',camera:{mode:'mjpeg'}}));
  await expect(cameraFrame(page)).toHaveCount(0);
  await expect(page.locator('snapmaker-u1-showcase-layout .camera snapmaker-u1-section-card')).toBeVisible();
  await page.evaluate(()=>(window as any).demo.testSender.close());
});
test('closing during pending signaling cannot leave a late receiver alive',async({page})=>{
  await preparePeers(page,true);
  await expect.poll(()=>page.evaluate(()=>typeof (window as any).demo.resolveOffer)).toBe('function');
  await cameraFrame(page).evaluate((el:any)=>(window as any).oldCameraPeers=el.contentWindow.testPeers);
  await page.locator('snapmaker-u1-showcase-layout').evaluate(el=>el.remove());
  await page.evaluate(async()=>{(window as any).demo.resolveOffer();await new Promise(resolve=>setTimeout(resolve,100));});
  expect(await page.evaluate(()=>((window as any).oldCameraPeers as RTCPeerConnection[]).every(pc=>pc.connectionState==='closed'))).toBe(true);
  await page.evaluate(()=>(window as any).demo.testSender.close());
});
test('actual provider plays a local loopback video and unloading closes the receiver',async({page,browserName})=>{
  await instrumentPeers(page);
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.evaluate(async()=>{
    const d=(window as any).demo;d.signaling=[];
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;
    const context=canvas.getContext('2d')!;context.fillStyle='#bf7135';context.fillRect(0,0,320,180);
    const stream=canvas.captureStream(4);const sender=new RTCPeerConnection({iceServers:[]});
    for(const track of stream.getTracks())sender.addTrack(track,stream);
    d.testSender=sender;d.testStream=stream;
    d.drawTimer=setInterval(()=>{context.fillStyle=Date.now()%2?'#bf7135':'#874a2d';context.fillRect(0,0,320,180);},150);
    await sender.setLocalDescription(await sender.createOffer());
    if(sender.iceGatheringState!=='complete')await new Promise<void>(resolve=>sender.addEventListener('icegatheringstatechange',()=>{if(sender.iceGatheringState==='complete')resolve();}));
    const candidates:RTCIceCandidateInit[]=[];
    d.hass.callApi=async(method:string,path:string,body:any)=>{
      d.signaling.push({method,path,type:body.type});
      if(body.type==='request')return {type:'offer',sdp:sender.localDescription!.sdp,id:'local-media',iceServers:[]};
      if(body.type==='answer'){await sender.setRemoteDescription({type:'answer',sdp:body.sdp});for(const c of candidates)await sender.addIceCandidate(c);return {};}
      if(body.type==='remote_candidate'){for(const c of body.candidates){if(sender.remoteDescription)await sender.addIceCandidate(c);else candidates.push(c);}return {};}
      throw new Error('Unexpected signaling message');
    };
    d.hass.states['sensor.renamed_1_files'].attributes.webrtc=true;
    (document.querySelector('snapmaker-u1-showcase-layout') as any).setConfig({device:'device-1',camera:{mode:'webrtc'},printer_image:'/studio-reference.png'});d.refresh();
  });
  const video=cameraCard(page).locator('video');
  await expect.poll(()=>video.evaluate((el:HTMLVideoElement)=>el.readyState),{timeout:15000}).toBeGreaterThanOrEqual(2);
  expect(await video.evaluate((el:HTMLVideoElement)=>el.videoWidth)).toBe(320);
  await holdReceiver(page);await page.locator('snapmaker-u1-showcase-layout').evaluate(el=>el.remove());
  await expectDisposed(page);
  if(browserName==='firefox')await expect.poll(()=>page.evaluate(()=>(window as any).demo.testSender.connectionState),{timeout:15000}).toMatch(/disconnected|failed|closed/);
  await page.evaluate(()=>{const d=(window as any).demo;clearInterval(d.drawTimer);d.testStream.getTracks().forEach((track:MediaStreamTrack)=>track.stop());d.testSender.close();});
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
});
test('native camera starts with same-origin scripts and no inline JavaScript',async({page})=>{
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.evaluate(()=>{
    const policy=document.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content="script-src 'self'";document.head.append(policy);
    (document.querySelector('snapmaker-u1-showcase-layout') as any).setConfig({device:'device-1',camera:{mode:'webrtc'},printer_image:'/studio-reference.png'});
  });
  await expect(cameraCard(page)).toBeVisible();
});
test('changing printers closes the old peer and scopes new native signaling',async({page})=>{
  await preparePeers(page);await waitForPeer(page);await holdReceiver(page);
  await page.evaluate(()=>{
    const d=(window as any).demo;const h={...d.hass,...d.fixture(2)};
    h.states['sensor.renamed_2_files'].attributes.webrtc=true;d.hass=h;
    (document.querySelector('snapmaker-u1-showcase-layout') as any).setConfig({device:'device-2',camera:{mode:'webrtc'},printer_image:'/studio-reference.png'});d.refresh();
  });
  await expectDisposed(page);
  await expect(cameraCard(page)).toBeVisible();expect(await cameraCard(page).evaluate((el:any)=>el._cfg.device)).toBe('device-2');
  await expect.poll(()=>page.evaluate(()=>(window as any).demo.signaling.some((m:any)=>m.path==='snapmaker_u1_card/webrtc/entry-2'))).toBe(true);
  await page.evaluate(()=>(window as any).demo.testSender.close());
});
test('missing installed camera resource gives actionable error and retry',async({page})=>{
  await page.route('**/snapmaker_u1_card/card/snapmaker-u1-card.js',route=>route.fulfill({status:404,body:'Missing test resource'}));
  await page.goto('/?provider=first&workspace=1');await page.waitForFunction(()=>(window as any).demo?.ready);
  await page.locator('snapmaker-u1-showcase-layout').evaluate((el:any)=>el.setConfig({device:'device-1',camera:{mode:'webrtc'}}));
  await expect(page.locator('snapmaker-u1-showcase-native-camera').getByRole('alert')).toContainText('could not load');
  await page.unroute('**/snapmaker_u1_card/card/snapmaker-u1-card.js');
  await page.getByRole('button',{name:'Retry camera'}).click();await expect(cameraCard(page)).toBeVisible();
});
test('official camera cancel confirmation sends no command when dismissed',async({page})=>{
  await openNative(page);
  const frame=page.frameLocator('snapmaker-u1-showcase-layout .camera iframe');
  await frame.getByRole('button',{name:'Cancel',exact:true}).click();
  const confirmation=frame.getByRole('dialog',{name:'Really cancel the print?'});
  await expect(confirmation).toBeVisible();await confirmation.getByRole('button',{name:'Keep printing',exact:true}).click();
  await expect(confirmation).not.toBeVisible();
  expect(await page.evaluate(()=>(window as any).demo.serviceCalls)).toEqual([]);
});
