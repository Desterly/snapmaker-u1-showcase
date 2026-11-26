import { LitElement, html, css } from 'lit';
import { FULL_CARD, SECTION_CARD, normalizeConfig } from './config';
import type { CardElement, HomeAssistant } from './types';
import { discoverPrinters } from './data/ironoxx';

export interface OfficialConfig { device?: string; sections?: string[]; full?: boolean }
export function officialCardConfig(device: string, sections?: string[], full = false): Record<string, unknown> {
  if (!device) throw new Error('Choose a printer before opening official controls.');
  const show = sections ? normalizeConfig({ popup: { controls: sections } }).popup.controls : undefined;
  // 2.4.1 disconnect clears MJPEG/timers but does not stop WebRTC/HA streams.
  // Restrict transports through public options until upstream cleanup is verified.
  return { type: `custom:${full ? FULL_CARD : SECTION_CARD}`, device, camera_webrtc: 'off', camera_ha_stream: 'off', ...(full ? {} : { show: show ?? ['job'] }) };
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
  static override styles = css`:host{display:block;min-width:0}.status{font:13px/1.6 system-ui;padding:16px;border:1px solid var(--divider-color,#ddd);border-radius:12px;color:var(--primary-text-color,#253244)}button{font:inherit;color:inherit;background:transparent;border:1px solid var(--divider-color,#bbb);border-radius:8px;padding:7px 12px;cursor:pointer}#host{min-width:0}`;
  set configuration(config: OfficialConfig) { this.setConfig(config); }
  setConfig(config: OfficialConfig): void {
    if (!config || typeof config !== 'object') throw new Error('Official card composition needs configuration.');
    if (config.sections) normalizeConfig({ popup: { controls: config.sections } });
    this.config = { device: config.device, sections: config.sections ? [...config.sections] : undefined, full: config.full === true };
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
    const config = officialCardConfig(device, this.config.sections, this.config.full);
    const key = JSON.stringify(config);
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
