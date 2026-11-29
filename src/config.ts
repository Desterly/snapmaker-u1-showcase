import externalAssets from '../external-assets.json';
export const VERSION = '0.1.0-alpha.4';
export const REAPER_STUDIO_IMAGE = externalAssets.studio.url;
export const DOMAIN = 'snapmaker_u1_card';
export const FULL_CARD = 'snapmaker-u1-card-ironoxx';
export const SECTION_CARD = 'snapmaker-u1-section-card';
export const STRATEGY = 'snapmaker-u1-showcase';
export const PANELS = ['camera', 'job', 'toolheads', 'climate', 'motion', 'files', 'history', 'layer', 'spools', 'maintenance', 'mesh', 'console', 'system', 'display', 'messages', 'upstream'] as const;
export type Panel = typeof PANELS[number];
export type Layout = 'full' | 'minimal' | 'maintenance';
export type Visual = 'studio' | 'cutaway';
export interface CameraConfig { mode: 'mjpeg' | 'webrtc' | 'still' }
export interface PopupConfig { enabled: boolean; controls: string[]; filament: string[] }
export interface ShowcaseConfig {
  type?: string; device?: string; name?: string; printer_image?: string;
  dashboard_style: 'showcase' | 'standard'; density: 'compact' | 'comfortable'; visualization: Visual; layout: Layout;
  axis_limits: Record<'x' | 'y' | 'z', [number, number]>;
  camera: CameraConfig; panels?: Panel[]; popup: PopupConfig; appearance: 'theme' | 'light' | 'dark';
  accent_color: string; show_odometer: boolean; jobs: 'completed' | 'total';
}
export const SECTIONS = ['stage', 'job', 'queue', 'files', 'history', 'toolheads', 'climate', 'motion', 'layer', 'spools', 'maintenance', 'mesh', 'console', 'system', 'display', 'messages', 'stats', 'charts', 'timelapse'];
export const DEFAULTS: ShowcaseConfig = {
  visualization: 'studio', layout: 'full', dashboard_style: 'showcase', density: 'compact', printer_image: REAPER_STUDIO_IMAGE, axis_limits: { x: [0, 271], y: [0, 335], z: [-6, 275] },
  camera: {mode: 'mjpeg'},
  popup: { enabled: true, controls: ['motion', 'climate'], filament: ['toolheads'] },
  appearance: 'dark', accent_color: '#ff5b43', show_odometer: true, jobs: 'completed'
};
export function normalizeConfig(value: unknown): ShowcaseConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Showcase configuration must be an object.');
  const input = value as Partial<ShowcaseConfig>;
  if (input.camera !== undefined && (!input.camera || typeof input.camera !== 'object' || Array.isArray(input.camera))) throw new Error('Camera configuration must contain a mode: mjpeg, webrtc or still.');
  const cfg: ShowcaseConfig = { ...DEFAULTS, ...input,
    axis_limits: structuredClone(input.axis_limits ?? DEFAULTS.axis_limits),
    camera: { ...DEFAULTS.camera, ...input.camera },
    popup: { ...DEFAULTS.popup, ...input.popup } };
  if (!['mjpeg','webrtc','still'].includes(cfg.camera.mode)) throw new Error('Camera mode must be mjpeg, webrtc or still.');
  if (!['showcase', 'standard'].includes(cfg.dashboard_style)) throw new Error('Choose Showcase or standard dashboard presentation.');
  if (!['compact', 'comfortable'].includes(cfg.density)) throw new Error('Choose compact or comfortable density.');
  if (cfg.printer_image !== undefined && (typeof cfg.printer_image !== 'string' || cfg.printer_image && !imageUrl(cfg.printer_image))) throw new Error('Printer image must be a Home Assistant /path or HTTP(S) image URL. Leave empty to use the vector.');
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

/** Display-only images; never a printer API or executable resource. */
export function imageUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value || /[\s\\<>"']/.test(value)) return null;
  if (/^\/(?!\/)/.test(value)) return value;
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? value : null; } catch { return null; }
}
