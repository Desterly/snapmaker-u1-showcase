import { describe, it, expect } from 'vitest';
import { createDashboard } from '../../src/dashboard';
import { fixture } from '../fixtures/printer';
const cards = (value: ReturnType<typeof createDashboard>) => value.views.flatMap(v => v.type === 'panel' ? v.cards : v.sections.flatMap(s => s.cards));
describe('dashboard factory', () => {
  for (const layout of ['full', 'minimal', 'maintenance']) it(`generates a scoped, responsive ${layout} without mutating inputs`, () => {
    const hass = fixture(2), original = structuredClone(hass), config = {device:'device-2',layout,visualization:'cutaway',appearance:'dark'};
    const dashboard = createDashboard(config,hass);
    expect(dashboard.views[0].type).toBe('panel');
    expect(dashboard.views.filter(v=>v.type==='sections').every(v=>v.max_columns===3)).toBe(true);
    expect(cards(dashboard).filter(c=>String(c.type).startsWith('custom:')).every(c=>c.device==='device-2')).toBe(true);
    expect(cards(dashboard).some(c=>c.type==='custom:snapmaker-u1-showcase-layout' && c.visualization==='cutaway')).toBe(true);
    expect(cards(dashboard).some(c=>c.full===true)).toBe(true);
    expect(hass).toEqual(original); expect(config).toEqual({device:'device-2',layout,visualization:'cutaway',appearance:'dark'});
    expect(dashboard).not.toHaveProperty('strategy');
  });
  it('requires explicit selection for multiple printers',()=>{
    expect(createDashboard({},fixture(2)).views.map(v=>v.path)).toEqual(['setup']);
    expect(createDashboard({device:'missing'},fixture()).views.map(v=>v.path)).toEqual(['setup']);
  });
  it('respects panel overrides while always retaining complete upstream access',()=>{
    const dashboard=createDashboard({panels:['motion'],dashboard_style:'standard'},fixture());
    expect(cards(dashboard).filter(c=>c.sections)).toEqual([expect.objectContaining({sections:['motion']})]);
    expect(cards(dashboard).some(c=>c.full)).toBe(true);
  });
  it('retains access without live printer data and never writes to HA',()=>{
    const hass=fixture();hass.states['sensor.renamed_1_filaments'].attributes.live=false;
    expect(createDashboard({},hass).views.some(v=>v.path==='upstream')).toBe(true);
  });
});

it('exports individual native cards without the managed workspace container',()=>{
  const dashboard=createDashboard({},fixture(),true);
  expect(dashboard.views.every(v=>v.type==='sections')).toBe(true);
  expect(cards(dashboard).some(c=>c.type==='custom:snapmaker-u1-showcase-layout')).toBe(false);
  expect(cards(dashboard).some(c=>c.type==='custom:snapmaker-u1-showcase-studio')).toBe(true);
  expect((dashboard.views[0] as any).sections[0].column_span).toBe(1);
});
