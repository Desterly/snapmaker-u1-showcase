import { LitElement, html, css } from 'lit';
import { FULL_CARD, SECTION_CARD, normalizeConfig, type ShowcaseConfig } from './config';
import type { CardElement, HomeAssistant } from './types';
import { discoverPrinters } from './data/ironoxx';

export interface OfficialConfig { safety?: boolean; emergency_stop?: 'show' | 'hold' | 'hide'; device?: string; sections?: string[]; full?: boolean; appearance?: ShowcaseConfig['appearance']; accent_color?: string; compact?: boolean; camera_height?: number; camera?: ShowcaseConfig['camera'] }
export function officialCardConfig(device: string, sections?: string[], full = false, options: OfficialConfig = {}): Record<string, unknown> {
  if (!device) throw new Error('Choose a printer before opening official controls.');
  const show = sections ? normalizeConfig({ popup: { controls: sections } }).popup.controls : undefined;
  // 2.4.1 disconnect clears MJPEG/timers but does not stop WebRTC/HA streams.
  // Restrict transports through public options until upstream cleanup is verified.
  return { type: `custom:${full ? FULL_CARD : SECTION_CARD}`, device, camera_webrtc: 'off', camera_ha_stream: 'off', camera_mode: options.camera?.mode === 'still' ? 'still' : 'auto', state_accent: false, ...(options.accent_color ? {accent_color: options.accent_color} : {}), ...(options.compact ? {compact: true} : {}), ...(options.camera_height ? {camera_height: options.camera_height, camera_fit: 'cover'} : {}), ...(options.emergency_stop ? {emergency_stop: options.emergency_stop} : {}), ...(full ? {} : { show: show ?? ['job'] }), ...(options.safety ? {layout: 'scroll', show: [], emergency_stop: 'show'} : {}) };
}
export async function waitForElement(tag: string, signal: AbortSignal, milliseconds = 5000): Promise<void> {
  if (signal.aborted) throw new DOMException('Card closed', 'AbortError');
  if (customElements.get(tag)) return;
  await new Promise<void>((resolve, reject) => {
    const clean = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); window.removeEventListener('showcase-provider-ready', ready); };
    const ready = () => { if (customElements.get(tag)) { clean(); resolve(); } };
    const abort = () => { clean(); reject(new DOMException('Card closed', 'AbortError')); };
    const timer = setTimeout(() => { clean(); reject(new Error(`Official ${tag} is not registered after ${milliseconds / 1000}s. Configure/update Ironoxx, check its frontend resource, then reload.`)); }, milliseconds);
    signal.addEventListener('abort', abort, { once: true });
    // index.ts bridges the one-shot registry promise to this cancellable listener.
    window.addEventListener('showcase-provider-ready', ready); ready();
  });
}

/** Owns only composition/lifecycle. It has no printer command implementation. */
export class OfficialCard extends LitElement {
  private config: OfficialConfig = {};
  private _hass?: HomeAssistant;
  private child?: CardElement;
  private controller?: AbortController;
  private key = '';
  private _preview = false;
  private error = '';
  private loading = true;
  static override styles = css`:host{display:block;min-width:0}.status{font:13px/1.6 system-ui;padding:16px;border:1px solid var(--divider-color,#ddd);border-radius:12px;color:var(--primary-text-color,#253244)}button{font:inherit;color:inherit;background:transparent;border:1px solid var(--divider-color,#bbb);border-radius:8px;padding:7px 12px;cursor:pointer}#host{min-width:0}:host([appearance=dark]){--primary-text-color:#ede9e4;--secondary-text-color:#a6a19b;--ha-card-background:#1c1c1c;--card-background-color:#1c1c1c;--secondary-background-color:#242424;--divider-color:#353535;--ha-card-border-color:transparent;--ha-card-border-radius:10px;--md-sys-color-surface:#1c1c1c;--md-sys-color-surface-container:#1c1c1c;--md-sys-color-surface-container-high:#262626;--md-sys-color-surface-container-highest:#303030;--md-sys-color-on-surface:#ede9e4;--md-sys-color-on-surface-variant:#a6a19b;--md-sys-color-outline-variant:#353535}:host([appearance=light]){--primary-text-color:#242321;--secondary-text-color:#706d69;--ha-card-background:#fff;--card-background-color:#fff;--secondary-background-color:#f2f1ef;--divider-color:#dedbd7;--md-sys-color-surface:#fff;--md-sys-color-surface-container:#f6f5f3;--md-sys-color-surface-container-high:#eceae7;--md-sys-color-on-surface:#242321;--md-sys-color-on-surface-variant:#706d69;--md-sys-color-outline-variant:#dedbd7}`;
  set configuration(config: OfficialConfig) { this.setConfig(config); }
  setConfig(config: OfficialConfig): void {
    if (!config || typeof config !== 'object') throw new Error('Official card composition needs configuration.');
    if (config.sections) normalizeConfig({ popup: { controls: config.sections } });
    const style = normalizeConfig({ appearance: config.appearance ?? 'theme', accent_color: config.accent_color ?? '#ff5b43', camera: config.camera });
    if (config.emergency_stop !== undefined && !['show','hold','hide'].includes(config.emergency_stop)) throw new Error('Unsupported official emergency stop mode.');
    // Non-bare layout with no sections retains the provider header, alerts and safety footer.
    this.config = { safety: config.safety === true, emergency_stop: config.emergency_stop, device: config.device, sections: config.sections ? [...config.sections] : undefined, full: config.full === true,
      camera: style.camera, appearance: style.appearance, accent_color: style.accent_color, compact: config.compact === true,
      camera_height: typeof config.camera_height === 'number' && Number.isFinite(config.camera_height) ? Math.max(160,Math.min(600,config.camera_height)) : undefined };
    this.setAttribute('appearance', style.appearance);
    this.ensureChild();
  }
  set hass(value: HomeAssistant) {
    this._hass = value;
    try { if (this.child) this.child.hass = value; }
    catch (error) {
      this.child?.remove(); this.child = undefined; this.loading = false;
      this.error = `Official card could not process this HA update. Check Ironoxx/Showcase compatibility and retry. ${String(error)}`;
      this.requestUpdate();
    }
    this.ensureChild();
  }
  get hass(): HomeAssistant | undefined { return this._hass; }
  set preview(value: boolean) { this._preview = !!value; if (this.child) { this.child.preview = this._preview; this.child.editMode = this._preview; } }
  get preview(): boolean { return this._preview; }
  set editMode(value: boolean) { this.preview = value; }
  get editMode(): boolean { return this.preview; }
  getGridOptions(): Record<string, unknown> { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  getCardSize(): number | Promise<number> { return this.child?.getCardSize?.() ?? 6; }
  override connectedCallback(): void { super.connectedCallback(); window.addEventListener('showcase-provider-ready', this.providerReady); this.key = ''; this.ensureChild(); }
  override disconnectedCallback(): void {
    window.removeEventListener('showcase-provider-ready', this.providerReady);
    this.controller?.abort(); this.child?.remove(); this.child = undefined; this.key = ''; super.disconnectedCallback();
  }
  private providerReady = () => { if (this.error) { this.key = ''; this.ensureChild(); } };
  private ensureChild(): void {
    if (!this.isConnected || !this._hass) return;
    const printers = discoverPrinters(this._hass);
    const device = this.config.device ?? (printers.length === 1 ? printers[0].id : undefined);
    if (!device) { this.error = 'Choose one configured Ironoxx printer in the visual editor before composing controls.'; this.loading = false; this.requestUpdate(); return; }
    const native = this.config.camera?.mode === 'webrtc' && !this.config.full && this.config.sections?.length === 1 && this.config.sections[0] === 'stage';
    const config = native ? { ...this.config, device, type: 'custom:snapmaker-u1-showcase-native-camera' } : officialCardConfig(device, this.config.sections, this.config.full, this.config);
    const key = JSON.stringify(config);
    this.style.setProperty('--primary-color', this.config.accent_color ?? '#ff5b43');
    this.style.setProperty('--md-sys-color-primary', this.config.accent_color ?? '#ff5b43');
    if (key === this.key) return;
    this.key = key; this.controller?.abort(); this.child?.remove(); this.child = undefined;
    this.loading = true; this.error = ''; this.requestUpdate();
    const controller = this.controller = new AbortController();
    void this.createChild(config, controller).catch(error => {
      if (controller.signal.aborted) return;
      this.error = error instanceof Error ? error.message : String(error); this.loading = false; this.requestUpdate();
    });
  }
  private async createChild(config: Record<string, unknown>, controller: AbortController): Promise<void> {
    const tag = String(config.type).replace(/^custom:/, '');
    await waitForElement(tag, controller.signal);
    if (!window.loadCardHelpers) throw new Error('Home Assistant card helpers are unavailable. Open a dashboard, reload the frontend and try again.');
    let timer: ReturnType<typeof setTimeout> | undefined;
    const helpers = await Promise.race([window.loadCardHelpers(), new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('HA card helpers timed out. Reload the frontend and check browser errors.')), 5000); })]).finally(() => clearTimeout(timer));
    if (controller.signal.aborted || !this.isConnected) return;
    const child = helpers.createCardElement(config);
    if (!child || child.localName !== tag || typeof child.setConfig !== 'function') throw new Error('HA returned an error card instead of the official Ironoxx component. Check upstream installation and configuration.');
    child.hass = this._hass; child.preview = this._preview; child.editMode = this._preview;
    if (controller.signal.aborted) return;
    this.child = child; this.loading = false; this.requestUpdate(); await this.updateComplete;
    if (!controller.signal.aborted && this.isConnected) this.renderRoot.querySelector('#host')?.replaceChildren(child);
    else { child.remove(); this.child = undefined; }
  }
  private retry(): void { this.key = ''; this.ensureChild(); }
  protected override render() {
    return html`${this.loading ? html`<div class="status" role="status">Waiting for official Ironoxx controls…</div>` : ''}${this.error ? html`<div class="status" role="alert">${this.error}<br><button @click=${this.retry}>Retry</button></div>` : ''}<div id="host"></div>`;
  }
}
