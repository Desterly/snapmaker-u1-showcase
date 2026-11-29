import { it, expect } from 'vitest';
import { normalizeConfig } from '../../src/config';
import { officialCardConfig } from '../../src/composition';
import { createDashboard } from '../../src/dashboard';
import { cameraFrameDocument } from '../../src/camera/frame';
import { fixture } from '../fixtures/printer';

it('validates camera transport and keeps existing dashboards on MJPEG by default',()=>{
  expect(normalizeConfig({}).camera.mode).toBe('mjpeg');
  expect(normalizeConfig({camera:{mode:'webrtc'}}).camera.mode).toBe('webrtc');
  expect(()=>normalizeConfig({camera:'webrtc'})).toThrow('configuration');
  expect(()=>normalizeConfig({camera:{mode:'raw'}})).toThrow('mode');
});
it('never enables WebRTC in an unisolated official card',()=>{
  expect(officialCardConfig('device-1',['stage'],false,{camera:{mode:'webrtc'}})).toMatchObject({camera_webrtc:'off',camera_ha_stream:'off'});
  expect(officialCardConfig('device-1',['stage'],false,{camera:{mode:'still'}})).toMatchObject({camera_mode:'still',camera_webrtc:'off'});
});
it('preserves camera options through generated workspace and native export',()=>{
  for(const editable of [false,true]){
    const dashboard=createDashboard({device:'device-2',camera:{mode:'webrtc'}},fixture(2),editable);
    const cards=dashboard.views.flatMap(v=>v.type==='panel'?v.cards:v.sections.flatMap(s=>s.cards));
    expect(cards.filter(c=>String(c.type).startsWith('custom:') && c.type!=='custom:snapmaker-u1-showcase-diagnostics').every(c=>c.camera && (c.camera as any).mode==='webrtc' && c.device==='device-2')).toBe(true);
  }
});
it('uses external same-origin scripts and escapes frame configuration',()=>{
  const html=cameraFrameDocument({id:'test',origin:'https://ha.example',resource:'/snapmaker_u1_card/card/snapmaker-u1-card.js',tag:'snapmaker-u1-section-card',theme:{},config:{device:'</script><script>bad()</script>'}},'https://ha.example/local/showcase.js?v=alpha&cache=3#showcase-native-camera');
  expect(html).toContain('type="application/json"');expect(html).toContain('type="module" src=');
  expect(html).not.toContain('<script>bad()');expect(html).not.toContain('type="module">');
  expect(html).toContain('&amp;cache=3');expect(html).toContain('\\u003c/script>');
});

it('composes workspace Safety with public options without changing standalone defaults',()=>{
  expect(officialCardConfig('device-2',[],false,{safety:true})).toMatchObject({type:'custom:snapmaker-u1-section-card',device:'device-2',show:[],layout:'scroll',emergency_stop:'show',camera_webrtc:'off'});
  expect(officialCardConfig('device-2',['stage'],false,{emergency_stop:'hide'})).toMatchObject({show:['stage'],emergency_stop:'hide'});
  expect(officialCardConfig('device-2',['stage'])).not.toHaveProperty('emergency_stop');
});
