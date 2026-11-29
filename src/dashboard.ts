import { normalizeConfig, type Panel, type ShowcaseConfig } from './config';
import { discoverPrinters, withRegistry } from './data/ironoxx';
import type { HomeAssistant } from './types';

export type DashboardCard = Record<string, unknown>;
export interface SectionsView {
  title: string; path: string; icon: string; type: 'sections'; max_columns: number;
  sections: { type: 'grid'; column_span?: number; cards: DashboardCard[] }[];
}
export interface PanelView { title: string; path: string; icon: string; type: 'panel'; cards: DashboardCard[] }
export type DashboardView = SectionsView | PanelView;
export interface Dashboard { title: string; views: DashboardView[] }
const defaults: Record<ShowcaseConfig['layout'], Panel[]> = {
  full: ['camera', 'job', 'toolheads', 'climate', 'motion', 'files', 'history', 'layer', 'spools', 'maintenance', 'mesh', 'console', 'system', 'display', 'messages'],
  minimal: ['camera', 'job', 'files', 'layer'],
  maintenance: ['toolheads', 'climate', 'motion', 'maintenance', 'mesh', 'system', 'messages']
};
const labels: Record<string, string> = { camera: 'Live view', job: 'Print progress', toolheads: 'Tools & filament', climate: 'Temperature & fans', motion: 'Motion', files: 'Files & queue', history: 'Print history', layer: 'Layer preview', spools: 'Spool inventory', maintenance: 'Maintenance', mesh: 'Bed mesh', console: 'Console', system: 'System', display: 'Printer display', messages: 'Messages' };
const view = (title: string, path: string, icon: string): SectionsView => ({ title, path, icon, type: 'sections', max_columns: 3, sections: [] });
const heading = (heading: string): DashboardCard => ({ type: 'heading', heading, heading_style: 'title' });
const official = (device: string, sections?: string[], full = false, style: Record<string,unknown> = {}): DashboardCard => ({ type: 'custom:snapmaker-u1-showcase-official', device, ...style, ...(full ? { full: true } : { sections }) });

/** Pure configuration factory. It never reads or writes any saved dashboard. */
export function createDashboard(value: unknown, hass: HomeAssistant, editable = false): Dashboard {
  const cfg = normalizeConfig(value), printers = discoverPrinters(hass);
  const selected = cfg.device ? printers.find(p => p.id === cfg.device) : printers.length === 1 ? printers[0] : undefined;
  const dashboard: Dashboard = { title: cfg.name || 'Snapmaker U1 Showcase', views: [] };
  if (!selected) {
    const setup = view('Printer setup', 'setup', 'mdi:printer-3d');
    setup.sections.push({ type: 'grid', cards: [{ type: 'custom:snapmaker-u1-showcase-diagnostics', device: cfg.device }] });
    dashboard.views.push(setup); return dashboard;
  }
  const device = selected.id;
  const style = {camera:cfg.camera,appearance:cfg.appearance,accent_color:cfg.accent_color,compact:cfg.density==='compact'};
  const overview = view(cfg.layout === 'maintenance' ? 'Workshop' : 'Overview', 'overview', 'mdi:printer-3d');
  overview.sections.push({ type: 'grid', column_span: 1, cards: [{ ...cfg, type: `custom:snapmaker-u1-showcase-${cfg.visualization}`, device }] });
  const controls = view('Controls', 'controls', 'mdi:tune');
  const library = view('Print library', 'library', 'mdi:folder-outline');
  const maintenance = view('Maintenance', 'maintenance', 'mdi:wrench-outline');
  for (const panel of [...new Set(cfg.panels ?? defaults[cfg.layout])]) {
    if (panel === 'upstream') continue; // Always supplied as its own complete view below.
    const target = ['camera', 'job'].includes(panel) ? overview : ['toolheads', 'climate', 'motion'].includes(panel) ? controls : ['files', 'history', 'layer', 'spools'].includes(panel) ? library : maintenance;
    target.sections.push({ type: 'grid', cards: [heading(labels[panel]), official(device, panel === 'camera' ? ['stage'] : panel === 'files' ? ['files', 'queue'] : [panel],false,style)] });
  }
  if (cfg.dashboard_style === 'showcase' && !editable) {
    dashboard.views.push({title:overview.title,path:overview.path,icon:overview.icon,type:'panel',cards:[{...cfg,type:'custom:snapmaker-u1-showcase-layout',device,panels:cfg.panels ?? defaults[cfg.layout]}]});
    dashboard.views.push(...[controls,library,maintenance].filter(v=>v.sections.length));
  } else dashboard.views.push(...[overview, controls, library, maintenance].filter(v => v.sections.length));
  const upstream = view('All printer features', 'upstream', 'mdi:apps');
  upstream.sections.push({ type: 'grid', column_span: 3, cards: [official(device, undefined, true,style)] });
  dashboard.views.push(upstream);
  const diagnostics = view('Diagnostics', 'diagnostics', 'mdi:information-outline');
  diagnostics.sections.push({ type: 'grid', cards: [{ type: 'custom:snapmaker-u1-showcase-diagnostics', device }] });
  dashboard.views.push(diagnostics);
  return dashboard;
}

/** Documented HA strategy boundary; the provider-specific registry read is centralized. */
export async function generateDashboard(config: unknown, hass: HomeAssistant, editable = false): Promise<Dashboard> {
  try { return createDashboard(config, await withRegistry(hass), editable); }
  catch (error) {
    // Preserve selection diagnostics if HA denies a full registry read. No IDs are guessed.
    if (discoverPrinters(hass).length) return createDashboard(config, hass, editable);
    const dashboard = createDashboard(config, hass, editable);
    const setup = dashboard.views[0];
    if (setup.type === 'sections') setup.sections[0].cards.unshift({ type: 'markdown', content: `Entity registry unavailable. Check account permissions, then reload. ${String(error)}` });
    return dashboard;
  }
}
