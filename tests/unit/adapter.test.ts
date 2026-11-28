import { describe, expect, it, vi } from 'vitest';
import { discoverPrinters, inspectPrinter, numeric, withRegistry } from '../../src/data/ironoxx';
import { normalizeConfig } from '../../src/config';
import { fixture } from '../fixtures/printer';
describe('provider adapter', () => {
  it('discovers renamed entities and separates selected from physically mounted', () => {
    const result = inspectPrinter(fixture());
    expect(discoverPrinters(fixture())).toHaveLength(1);
    expect(result.model).toMatchObject({ mounted: 0, selected: 1, hours: 123.5, completedJobs: 61, totalJobs: 64, flow: 101, entryId: 'entry-1' });
    expect(result.model?.heads[0]).toMatchObject({ temperature: 212.4, color: '#f19d74', position: 'active' });
  });
  it('requires selection for multiple printers and scopes all roles', () => {
    expect(inspectPrinter(fixture(2)).diagnostics[0].code).toBe('selection-required');
    expect(inspectPrinter(fixture(2), 'device-2').model?.entryId).toBe('entry-2');
  });
  it('does not fabricate data offline, but retains labeled statistics and spool metadata', () => {
    const h = fixture(); h.states.sensor_undefined = { entity_id: 'x', state: 'unknown', attributes: {} };
    h.states['sensor.renamed_1_filaments'].attributes.live = false;
    expect(inspectPrinter(h).model).toMatchObject({ online: false, axes: [null, null, null], mounted: null, speed: null, hours: 123.5 });
    expect(inspectPrinter(h).model?.heads[0]).toMatchObject({ temperature: null, color: '#f19d74', position: 'unknown' });
  });
  it('rejects a mixed-entry printer map and ambiguous mounted state', () => {
    const h = fixture(); h.states['sensor.renamed_1_files'].attributes.entry_id = 'other';
    expect(inspectPrinter(h).model).toBeNull();
    h.states['sensor.renamed_1_files'].attributes.entry_id = 'entry-1';
    h.states['sensor.renamed_1_filaments'].attributes.head_states = ['active', 'active'];
    expect(inspectPrinter(h).model?.mounted).toBeNull();
    expect(inspectPrinter(h).model?.heads[0].position).toBe('unknown');
  });
  it('reports missing/disabled roles and changed contracts', () => {
    const h = fixture(); h.entities!['sensor.renamed_1_machine'].disabled_by = 'user';
    expect(inspectPrinter(h).diagnostics.some(d => d.code === 'disabled-machine')).toBe(true);
    delete h.entities!['sensor.renamed_1_filaments'];
    expect(inspectPrinter(h).diagnostics.some(d => d.code === 'missing-filaments')).toBe(true);
  });
  it('converts only explicitly known statistics units', () => {
    const h = fixture(); h.states['sensor.renamed_1_statistics'].state = '3600'; h.states['sensor.renamed_1_statistics'].attributes.unit_of_measurement = 's';
    expect(inspectPrinter(h).model?.hours).toBe(1);
    h.states['sensor.renamed_1_statistics'].attributes.unit_of_measurement = '?';
    expect(inspectPrinter(h).model?.hours).toBeNull();
    expect([null, '', true, undefined, NaN, Infinity].map(numeric)).toEqual([null, null, null, null, null, null]);
  });
  it('reads missing registry metadata once per connection and source', async () => {
    const h = fixture(), entities = Object.values(h.entities!); for (const e of Object.values(h.entities!)) delete e.translation_key;
    h.callWS = vi.fn().mockResolvedValue(entities.map(e => ({ ...e, translation_key: e.entity_id.split('_').at(-1) })));
    h.connection = {};
    await withRegistry(h); await withRegistry(h);
    expect(h.callWS).toHaveBeenCalledTimes(1);
  });
});
describe('configuration', () => {
  it('validates limits and never accepts unknown control sections', () => {
    expect(normalizeConfig({}).axis_limits.z).toEqual([-6, 275]);
    expect(() => normalizeConfig({ axis_limits: { x: [0, 0] } })).toThrow();
    expect(() => normalizeConfig({ popup: { controls: ['raw-gcode'] } })).toThrow();
    expect(() => normalizeConfig({ accent_color: 'url(bad)' })).toThrow();
  });
});

describe('contract and failure regression cases', () => {
  it('distinguishes absent integration from configured-with-no-visible-printer',()=>{
    expect(inspectPrinter({states:{},entities:{}}).diagnostics[0].code).toBe('integration-missing');
    expect(inspectPrinter({states:{},entities:{},config:{components:['snapmaker_u1_card']}}).diagnostics[0].code).toBe('no-printer');
  });
  it('treats unavailable filament state as offline even with retained live attributes',()=>{
    const h=fixture();h.states['sensor.renamed_1_filaments'].state='unavailable';
    expect(inspectPrinter(h).model).toMatchObject({online:false,mounted:null,axes:[null,null,null]});
  });
  it('preserves unknown values and rejects nonfinite/invalid statistics',()=>{
    const h=fixture();const machine=h.states['sensor.renamed_1_machine'].attributes.values as Record<string,unknown>;
    machine.toolhead_position_x='unknown';machine.extruder_temperature=NaN;
    h.states['sensor.renamed_1_statistics'].state='-10';
    h.states['sensor.renamed_1_statistics'].attributes.totals={prints:2,completed:3};
    expect(inspectPrinter(h).model).toMatchObject({axes:[null,100,20],hours:null,totalJobs:2,completedJobs:null});
    expect(inspectPrinter(h).model?.heads[0].temperature).toBeNull();
    h.states['sensor.renamed_1_statistics'].attributes.totals={prints:2.3,completed:-1};
    expect(inspectPrinter(h).model).toMatchObject({totalJobs:null,completedJobs:null});
  });
  it('diagnoses unknown provider versions and changed payloads without guessing',()=>{
    const h=fixture();h.states['sensor.renamed_1_files'].attributes.version='99.0.0';
    h.states['sensor.renamed_1_machine'].attributes.values='changed';
    h.states['sensor.renamed_1_filaments'].attributes.slots='changed';
    h.states['sensor.renamed_1_filaments'].attributes.head_states=null;
    const inspected=inspectPrinter(h);expect(inspected.diagnostics.map(d=>d.code)).toEqual(expect.arrayContaining(['provider-version','machine-contract','filament-contract']));
    expect(inspected.model).toMatchObject({mounted:null,axes:[null,null,null]});
  });
  it('does not resolve duplicate role or flow entities arbitrarily',()=>{
    const h=fixture();h.entities!['sensor.extra']={...h.entities!['sensor.renamed_1_machine'],entity_id:'sensor.extra'};
    h.entities!['number.extra']={...h.entities!['number.renamed_1_flow_factor'],entity_id:'number.extra'};
    expect(inspectPrinter(h).model?.axes).toEqual([null,null,null]);
    expect(inspectPrinter(h).model?.flow).toBeNull();
  });
  it('enriches partially reduced metadata and rejects malformed registry responses',async()=>{
    const h=fixture();const full=structuredClone(Object.values(h.entities!));delete h.entities!['sensor.renamed_1_filaments'].translation_key;
    h.connection={};h.callWS=vi.fn().mockResolvedValue(full);
    expect(inspectPrinter(await withRegistry(h)).model?.mounted).toBe(0);
    expect(h.callWS).toHaveBeenCalledTimes(1);
    h.connection={};h.callWS=vi.fn().mockResolvedValue({changed:true});await expect(withRegistry(h)).rejects.toThrow('response changed');
  });
});

it('normalizes read-only job data without inventing units or leaking between printers',()=>{
  const h=fixture(2);h.states['sensor.renamed_2_machine'].attributes.values={progress:40,filename:'other.gcode',current_layer:2,total_layer:10,print_duration:120};
  h.states['sensor.renamed_2_machine'].attributes.attrs={print_duration:{unit_of_measurement:'s'}};
  expect(inspectPrinter(h,'device-1').model?.job).toMatchObject({progress:74.1,filename:'Workshop_sample.gcode',elapsedMinutes:83,remainingMinutes:25,thumbnail:'/preview-model.svg'});
  expect(inspectPrinter(h,'device-2').model?.job).toMatchObject({progress:40,filename:'other.gcode',elapsedMinutes:2,thumbnail:null});
  h.states['sensor.renamed_2_machine'].attributes.attrs={};
  expect(inspectPrinter(h,'device-2').model?.job.elapsedMinutes).toBeNull();
  h.states['sensor.renamed_2_filaments'].attributes.live=false;
  expect(inspectPrinter(h,'device-2').model?.job).toMatchObject({progress:null,filename:null,elapsedMinutes:null,remainingMinutes:null,thumbnail:null});
});
it('validates display-only images and new presentation settings',()=>{
  expect(normalizeConfig({}).dashboard_style).toBe('showcase');expect(normalizeConfig({}).density).toBe('compact');
  expect(()=>normalizeConfig({printer_image:'javascript:alert(1)'})).toThrow();
  expect(()=>normalizeConfig({printer_image:'/\"><script>bad</script>'})).toThrow();
  expect(normalizeConfig({printer_image:'/local/studio.png'}).printer_image).toBe('/local/studio.png');
  expect(normalizeConfig({printer_image:''}).printer_image).toBe('');
});
