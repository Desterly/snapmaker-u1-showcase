import type { HomeAssistant } from '../../src/types';
/** Synthetic HA snapshots shaped against the locally inspected official 2.4.1 contract. */
export function fixture(count = 1): HomeAssistant {
  const hass: HomeAssistant = { states: {}, entities: {}, devices: {}, connected: true,
    config: { version: '2026.11.3', components: ['snapmaker_u1_card'] } };
  for (let n = 1; n <= count; n++) {
    const device = `device-${n}`, entry = `entry-${n}`;
    hass.devices![device] = { id: device, name: `Workshop ${n}`, sw_version: '2.4.1' };
    const add = (role: string, state: string, attributes: Record<string, unknown>, domain = 'sensor') => {
      const id = `${domain}.renamed_${n}_${role}`;
      hass.entities![id] = { entity_id: id, platform: 'snapmaker_u1_card', device_id: device, translation_key: role };
      hass.states[id] = { entity_id: id, state, attributes: { entry_id: entry, ...attributes } };
    };
    add('machine', 'ready', { values: { printer_state: 'ready', current_print_state: 'printing', machine_state: 'printing',
      extruder_temperature: 212.4, extruder_target: 215, extruder1_temperature: 28, extruder1_target: 0,
      progress:74.1,filename:'Workshop_sample.gcode',current_layer:140,total_layer:260,print_duration:83,
      bed_temperature: 57, bed_target: 60, print_speed: 120, toolhead_position_x: 135, toolhead_position_y: 100, toolhead_position_z: 20,
      e0_filament: 'on', e1_filament: 'off' }, attrs: {print_duration:{unit_of_measurement:'min'}} });
    add('filaments', '4', { live: true, active_head: 1, print_state: 'printing', head_states: ['active', 'parked', 'parked', 'parked'],
      slots: ['#f19d74', '#a7c9bb', '#a7bedd', '#d4b576'].map((color, index) => ({ index, loaded: true, color, type: 'PLA', sub_type: index ? '' : 'Silk' })) });
    add('statistics', '123.5', { unit_of_measurement: 'h', months: [{ month: '2026-11', prints: 10 }], totals: { prints: 64, completed: 61 } });
    add('files', '0', { version: '2.4.1', files: [{path:'Workshop_sample.gcode',thumb:'/preview-model.svg'}], all: [], preferences: {} });
    add('flow_factor', '101', {}, 'number');
    add('camera','idle',{entity_picture:'/preview-camera.svg',mode:'still',supported_features:0},'camera');
    add('remaining','25',{unit_of_measurement:'min'});
    add('finish','2026-11-28T23:49:00Z',{});
    add('live', 'on', {}, 'binary_sensor');
  }
  return hass;
}
