import compatibility from '../../compatibility.json';
import { DOMAIN, imageUrl } from '../config';
import type { HomeAssistant, RegistryEntity, Printer, Inspection, Diagnostic, PrinterModel, Role } from '../types';

export const object = (v: unknown): Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
export const numeric = (v: unknown): number | null => {
  if (typeof v !== 'number' && (typeof v !== 'string' || !v.trim())) return null;
  const n = Number(v); return Number.isFinite(n) ? n : null;
};
const valid = (state: string | undefined) => state !== undefined && !['unknown', 'unavailable', ''].includes(state);
const roles: Role[] = ['machine', 'filaments', 'statistics', 'files'];
const issue = (code: string, message: string, level: Diagnostic['level'] = 'warning'): Diagnostic => ({ code, message, level });

export function discoverPrinters(hass: HomeAssistant): Printer[] {
  const result = new Map<string, Printer>();
  for (const entity of Object.values(hass.entities ?? {})) {
    if (entity.platform !== DOMAIN || !entity.device_id) continue;
    const dev = hass.devices?.[entity.device_id];
    const printer = result.get(entity.device_id) ?? { id: entity.device_id, name: dev?.name_by_user || dev?.name || 'Snapmaker U1', version: dev?.sw_version ?? null, roles: {} };
    if (roles.includes(entity.translation_key as Role)) {
      const key = entity.translation_key as Role;
      // Duplicates are ambiguous; they are diagnosed instead of silently selecting another printer/role.
      if (printer.roles[key]) printer.roles[key] = { ...entity, disabled_by: 'ambiguous' };
      else printer.roles[key] = entity;
    }
    result.set(entity.device_id, printer);
  }
  return [...result.values()].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function inspectPrinter(hass: HomeAssistant, device?: string): Inspection {
  const diagnostics: Diagnostic[] = [];
  const printers = discoverPrinters(hass);
  if (hass.config?.version && Number(hass.config.version.split('.')[0]) < 2026 || hass.config?.version?.startsWith('2026.') && Number(hass.config.version.split('.')[1]) < 11) diagnostics.push(issue('ha-version', 'The strategy/editor installation targets Home Assistant 2026.11+. Older hosts are not certified.'));
  if (!printers.length) {
    const hasProvider = Object.values(hass.entities ?? {}).some(e => e.platform === DOMAIN) || hass.config?.components?.includes(DOMAIN);
    diagnostics.push(issue(hasProvider ? 'no-printer' : 'integration-missing', hasProvider ? 'Ironoxx is present but no printer device is configured or visible. Add a printer in Devices & services.' : 'Install and configure the official Ironoxx Snapmaker U1 Card integration first, then reload this dashboard.', 'error'));
    return { printers, printer: null, model: null, diagnostics };
  }
  const printer = device ? printers.find(p => p.id === device) : printers.length === 1 ? printers[0] : undefined;
  if (!printer) {
    diagnostics.push(issue(device ? 'device-missing' : 'selection-required', device ? 'The selected printer no longer exists. Choose a printer in the visual editor.' : 'Several U1 printers are configured. Select one in the visual editor.', 'error'));
    return { printers, printer: null, model: null, diagnostics };
  }
  for (const role of roles) {
    const entity = printer.roles[role];
    if (!entity) diagnostics.push(issue(`missing-${role}`, `No ${role} entity role found for ${printer.name}. Check disabled entities and registry metadata.`, role === 'machine' || role === 'filaments' ? 'error' : 'warning'));
    else if (entity.disabled_by) diagnostics.push(issue(`disabled-${role}`, `${role} is disabled or ambiguous (${entity.disabled_by}). Enable the correct entity in Devices & services.`, 'error'));
  }
  const read = (role: Role) => {
    const entity = printer.roles[role];
    return entity && !entity.disabled_by ? hass.states[entity.entity_id] : undefined;
  };
  const machine = read('machine'), filament = read('filaments'), stats = read('statistics'), files = read('files');
  const m = object(machine?.attributes), f = object(filament?.attributes), values = object(m.values);
  const ids = [m.entry_id, f.entry_id, stats?.attributes.entry_id, files?.attributes.entry_id].filter(v => typeof v === 'string' && v);
  if (new Set(ids).size > 1) diagnostics.push(issue('entry-mismatch', 'Provider entities disagree about the printer config entry. No telemetry will be presented; check entity ownership.', 'error'));
  const entryId = ids.length && new Set(ids).size === 1 ? String(ids[0]) : null;
  if (!entryId) diagnostics.push(issue('entry-missing', 'The provider did not supply a consistent config-entry identity.', 'error'));
  const version = typeof files?.attributes.version === 'string' ? files.attributes.version : printer.version;
  if (!compatibility.testedProviders.some(p => p.version === version)) diagnostics.push(issue('provider-version', `Ironoxx ${version ?? 'version unknown'} is not in this alpha’s tested provider list (2.4.1). Official cards remain accessible; telemetry is validated field by field.`));
  const live = f.live === true && valid(machine?.state) && valid(filament?.state) && hass.connected !== false;
  if (!live) diagnostics.push(issue('offline', 'Printer offline or live telemetry unavailable. Spool metadata/statistics may be retained; live positions and temperatures are hidden.', 'info'));
  if (live && (!m.values || Array.isArray(m.values) || typeof m.values !== 'object')) diagnostics.push(issue('machine-contract', 'The machine sensor values object changed or is missing. Update Showcase or report the provider contract.', 'error'));
  if (filament && (!Array.isArray(f.slots) || !Array.isArray(f.head_states))) diagnostics.push(issue('filament-contract', 'Filament slots/head_states are missing or changed. Tool status will stay unknown.', 'error'));
  if (diagnostics.some(d => ['entry-mismatch', 'entry-missing'].includes(d.code))) return { printers, printer, model: null, diagnostics };
  const positions = Array.isArray(f.head_states) ? f.head_states : [];
  const active = positions.flatMap((s, i) => s === 'active' && i < 4 ? [i] : []);
  if (active.length > 1) diagnostics.push(issue('head-conflict', 'More than one tool reports mounted. Physical mount is unknown; inspect the printer.', 'error'));
  const mounted = live && active.length === 1 ? active[0] : null;
  const selected = live && Number.isInteger(f.active_head) && Number(f.active_head) >= 0 && Number(f.active_head) < 4 ? Number(f.active_head) : null;
  const slots = Array.isArray(f.slots) ? f.slots.map(object) : [];
  const liveNumber = (key: string) => live ? numeric(values[key]) : null;
  const totals = object(stats?.attributes.totals);
  const measuredHours = valid(stats?.state) ? numeric(stats?.state) : null;
  const hoursRaw = measuredHours !== null && measuredHours >= 0 ? measuredHours : null;
  const unit = stats?.attributes.unit_of_measurement;
  const hours = hoursRaw === null ? null : unit === 'h' ? hoursRaw : unit === 'min' ? hoursRaw / 60 : unit === 's' ? hoursRaw / 3600 : null;
  if (hoursRaw !== null && hours === null) diagnostics.push(issue('statistics-unit', 'Statistics have an unknown time unit; hours are not guessed.'));
  const flowEntries = Object.values(hass.entities ?? {}).filter(e => e.platform === DOMAIN && e.device_id === printer.id && e.translation_key === 'flow_factor' && !e.disabled_by);
  const flowEntry = flowEntries.length === 1 ? flowEntries[0] : undefined;
  const count = (value: unknown) => { const n = numeric(value); return n !== null && Number.isInteger(n) && n >= 0 ? n : null; };
  const totalJobs = count(totals.prints), completedJobs = count(totals.completed);
  const inconsistentCounts = totalJobs !== null && completedJobs !== null && completedJobs > totalJobs;
  if (inconsistentCounts) diagnostics.push(issue('statistics-counts', 'Completed prints exceed total attempts; completed count is hidden until the provider statistics are consistent.'));
  const flow = flowEntry && valid(hass.states[flowEntry.entity_id]?.state) ? numeric(hass.states[flowEntry.entity_id].state) : null;
  const roleState = (key: string) => {
    const matches = Object.values(hass.entities ?? {}).filter(e => e.platform === DOMAIN && e.device_id === printer.id && e.translation_key === key && !e.disabled_by);
    return matches.length === 1 ? hass.states[matches[0].entity_id] : undefined;
  };
  const nonnegative = (value: unknown) => { const n = numeric(value); return n !== null && n >= 0 ? n : null; };
  const minutes = (value: unknown, unit: unknown) => { const n = nonnegative(value); return n === null ? null : unit === 'min' ? n : unit === 's' ? n / 60 : unit === 'h' ? n * 60 : null; };
  const remaining = roleState('remaining'), finish = roleState('finish'), thumbnail = roleState('thumbnail');
  const filename = typeof values.filename === 'string' && values.filename ? values.filename : null;
  const fileList = Array.isArray(files?.attributes.files) ? files.attributes.files : [];
  const jobFile = filename ? fileList.map(object).find(file => file.path === filename) : undefined;
  const progress = liveNumber('progress');
  const eta = live && valid(finish?.state) && Number.isFinite(Date.parse(finish!.state)) ? finish!.state : null;
  const model: PrinterModel = {
    device: printer.id, name: printer.name, version: version ?? null, entryId, online: live,
    status: live && typeof values.current_print_state === 'string' ? values.current_print_state : null,
    machineState: live && typeof values.machine_state === 'string' ? values.machine_state : null,
    mounted, selected,
    heads: [0, 1, 2, 3].map(index => {
      const slot = slots.find(s => s.index === index), prefix = index ? `extruder${index}` : 'extruder';
      const rawPosition = live ? positions[index] : undefined;
      return { index, position: active.length > 1 ? 'unknown' : rawPosition === 'active' || rawPosition === 'parked' ? rawPosition : 'unknown', selected: selected === index,
        color: slot?.loaded === true && typeof slot.color === 'string' && /^#[0-9a-f]{6}$/i.test(slot.color) ? slot.color : null,
        material: slot?.loaded === true ? [slot.type, slot.sub_type].filter(v => typeof v === 'string' && v).join(' ') || null : null,
        spoolKnown: slot?.loaded === true,
        inHead: live && values[`e${index}_filament`] === 'on' ? true : live && values[`e${index}_filament`] === 'off' ? false : null,
        temperature: liveNumber(`${prefix}_temperature`), target: liveNumber(`${prefix}_target`) };
    }),
    axes: ['x', 'y', 'z'].map(a => liveNumber(`toolhead_position_${a}`)),
    bed: { current: liveNumber('bed_temperature'), target: liveNumber('bed_target') },
    job: {
      filename: live ? filename : null, progress: progress !== null && progress >= 0 && progress <= 100 ? progress : null,
      layer: live ? count(values.current_layer) : null, totalLayers: live ? count(values.total_layer) : null,
      elapsedMinutes: live ? minutes(values.print_duration, object(object(m.attrs).print_duration).unit_of_measurement) : null,
      remainingMinutes: live && valid(remaining?.state) ? minutes(remaining?.state, remaining?.attributes.unit_of_measurement) : null,
      eta, thumbnail: live ? imageUrl(jobFile?.thumb) ?? imageUrl(thumbnail?.attributes.entity_picture) : null
    },
    speed: liveNumber('print_speed'), flow: live ? flow : null, hours,
    totalJobs, completedJobs: inconsistentCounts ? null : completedJobs
  };
  return { printers, printer, model, diagnostics };
}

/** Only HA registry reads, once per connection/registry snapshot; never printer polling. */
const registryCache = new WeakMap<object, { source: unknown; promise: Promise<RegistryEntity[]> }>();
export async function withRegistry(hass: HomeAssistant): Promise<HomeAssistant> {
  const own = Object.values(hass.entities ?? {}).filter(e => e.platform === DOMAIN);
  if (own.length && own.every(e => e.translation_key) || !hass.callWS) return hass;
  const key = hass.connection ?? hass;
  let cached = registryCache.get(key);
  if (!cached || cached.source !== hass.entities) {
    cached = { source: hass.entities, promise: hass.callWS<RegistryEntity[]>({ type: 'config/entity_registry/list' }) };
    registryCache.set(key, cached);
  }
  const entries = await cached.promise;
  if (!Array.isArray(entries)) throw new Error('HA entity-registry response changed. Check Showcase compatibility.');
  return { ...hass, entities: { ...hass.entities, ...Object.fromEntries(entries.map(e => [e.entity_id, e])) } };
}
