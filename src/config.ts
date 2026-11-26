export const VERSION = '0.1.0-alpha.1';
export const DOMAIN = 'snapmaker_u1_card';
export const FULL_CARD = 'snapmaker-u1-card-ironoxx';
export const SECTION_CARD = 'snapmaker-u1-section-card';
export const STRATEGY = 'snapmaker-u1-showcase';
export const PANELS = ['camera', 'job', 'toolheads', 'climate', 'motion', 'files', 'history', 'layer', 'spools', 'maintenance', 'mesh', 'console', 'system', 'display', 'messages', 'upstream'] as const;
export type Panel = typeof PANELS[number];
export type Layout = 'full' | 'minimal' | 'maintenance';
export type Visual = 'studio' | 'cutaway';
export interface PopupConfig { enabled: boolean; controls: string[]; filament: string[] }
export interface ShowcaseConfig {
  type?: string; device?: string; name?: string; visualization: Visual; layout: Layout;
  axis_limits: Record<'x' | 'y' | 'z', [number, number]>;
  panels?: Panel[]; popup: PopupConfig; appearance: 'theme' | 'light' | 'dark';
  accent_color: string; show_odometer: boolean; jobs: 'completed' | 'total';
}
export const SECTIONS = ['stage', 'job', 'queue', 'files', 'history', 'toolheads', 'climate', 'motion', 'layer', 'spools', 'maintenance', 'mesh', 'console', 'system', 'display', 'messages', 'stats', 'charts', 'timelapse'];
export const DEFAULTS: ShowcaseConfig = {
  visualization: 'studio', layout: 'full', axis_limits: { x: [0, 271], y: [0, 335], z: [-6, 275] },
  popup: { enabled: true, controls: ['motion', 'climate'], filament: ['toolheads'] },
  appearance: 'theme', accent_color: '#ee8368', show_odometer: true, jobs: 'completed'
};
export function normalizeConfig(value: unknown): ShowcaseConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Showcase configuration must be an object.');
  const input = value as Partial<ShowcaseConfig>;
  const cfg: ShowcaseConfig = { ...DEFAULTS, ...input,
    axis_limits: structuredClone(input.axis_limits ?? DEFAULTS.axis_limits),
    popup: { ...DEFAULTS.popup, ...input.popup } };
  if (!['studio', 'cutaway'].includes(cfg.visualization)) throw new Error('Choose Studio or Cutaway.');
  if (!['full', 'minimal', 'maintenance'].includes(cfg.layout)) throw new Error('Choose Full, Minimal or Maintenance.');
  if (!['theme', 'light', 'dark'].includes(cfg.appearance)) throw new Error('Appearance must be theme, light or dark.');
  if (!['completed', 'total'].includes(cfg.jobs)) throw new Error('Choose completed or total jobs.');
  if (cfg.name !== undefined && (typeof cfg.name !== 'string' || cfg.name.length > 128)) throw new Error('Title must be text, up to 128 characters.');
  if (cfg.device !== undefined && (typeof cfg.device !== 'string' || !cfg.device.trim())) throw new Error('Choose a valid printer device.');
  if (!/^#[0-9a-f]{6}$/i.test(cfg.accent_color)) throw new Error('Accent color must be #RRGGBB.');
  for (const axis of ['x', 'y', 'z'] as const) {
    const range = cfg.axis_limits[axis];
    if (!Array.isArray(range) || range.length !== 2 || !range.every(n => typeof n === 'number' && Number.isFinite(n)) || range[0] >= range[1]) throw new Error(`${axis.toUpperCase()} limits need two finite numbers, minimum below maximum.`);
  }
  for (const key of ['controls', 'filament'] as const) {
    const list = cfg.popup[key];
    if (!Array.isArray(list) || list.length > 8 || list.some(s => !SECTIONS.includes(s))) throw new Error(`Popup ${key} must contain valid official sections (at most eight).`);
    cfg.popup[key] = [...new Set(list)];
  }
  if (typeof cfg.popup.enabled !== 'boolean' || typeof cfg.show_odometer !== 'boolean') throw new Error('Popup and odometer toggles must be booleans.');
  if (cfg.panels !== undefined && (!Array.isArray(cfg.panels) || cfg.panels.some(p => !PANELS.includes(p)))) throw new Error('Unknown dashboard panel.');
  if (cfg.panels) cfg.panels = cfg.panels.length ? [...new Set(cfg.panels)] : undefined;
  return cfg;
}
