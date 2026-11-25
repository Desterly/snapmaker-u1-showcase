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
