import { LitElement, css, html } from 'lit';
import compatibility from '../../compatibility.json';
import { officialCardConfig, type OfficialConfig } from '../composition';
import { normalizeConfig } from '../config';
import { discoverPrinters } from '../data/ironoxx';
import { cameraFrameDocument, type CameraWindow } from './frame';
import type { HomeAssistant } from '../types';

const THEME_TOKENS = [
  '--primary-text-color', '--secondary-text-color', '--ha-card-background', '--card-background-color',
  '--secondary-background-color', '--divider-color', '--primary-color', '--primary-font-family',
  '--ha-card-border-color', '--ha-card-border-radius', '--error-color', '--warning-color', '--success-color',
  '--md-sys-color-surface', '--md-sys-color-surface-container', '--md-sys-color-surface-container-high',
  '--md-sys-color-surface-container-highest', '--md-sys-color-on-surface', '--md-sys-color-on-surface-variant',
  '--md-sys-color-outline-variant', '--md-sys-color-primary', '--md-sys-color-primary-container'
];
let nextFrame = 0;

/** The camera's browsing context owns its peers; document teardown closes them. */
export class NativeCamera extends LitElement {
  private config: OfficialConfig = {};
  private _hass?: HomeAssistant;
  private _preview = false;
  private frame?: HTMLIFrameElement;
  private frameId = '';
  private timer?: ReturnType<typeof setTimeout>;
  private loading = false;
  private error = '';
  static override styles = css`:host{display:block;min-width:0}iframe{display:block;width:100%;height:420px;border:0;background:transparent}.status{font:12px/1.5 system-ui;padding:12px;color:var(--secondary-text-color,#999)}button{font:inherit;color:inherit;background:transparent;border:1px solid var(--divider-color,#555);border-radius:8px;padding:5px 10px;cursor:pointer}`;

  setConfig(config: OfficialConfig): void {
    const value = normalizeConfig(config);
    this.config = {
      device: value.device, appearance: value.appearance, accent_color: value.accent_color,
      emergency_stop: config.emergency_stop, camera: value.camera, compact: config.compact === true,
      camera_height: typeof config.camera_height === 'number' && Number.isFinite(config.camera_height) ? Math.max(160, Math.min(600, config.camera_height)) : undefined
    };
    this.error = '';
    if (this.frame) this.destroyFrame();
    this.start();
  }
  set hass(hass: HomeAssistant) { this._hass = hass; this.bridge()?.setHass(hass); this.start(); }
  get hass(): HomeAssistant | undefined { return this._hass; }
  set preview(value: boolean) {
    const changed = this._preview !== !!value;
    this._preview = !!value;
    if (changed && value) this.destroyFrame();
    if (changed && !value) this.start();
    this.requestUpdate();
  }
  get preview() { return this._preview; }
  set editMode(value: boolean) { this.preview = value; }
  get editMode() { return this.preview; }
  override connectedCallback(): void {
    super.connectedCallback(); window.addEventListener('message', this.message); this.start();
  }
  override disconnectedCallback(): void {
    window.removeEventListener('message', this.message); this.destroyFrame(); super.disconnectedCallback();
  }
  private bridge() { return (this.frame?.contentWindow as CameraWindow | null)?.showcaseCamera; }
  private destroyFrame(): void {
    clearTimeout(this.timer); this.timer = undefined;
    // Browser document teardown, without touching the provider's private state.
    this.frame?.remove(); this.frame = undefined; this.loading = false; this.frameId = '';
  }
  private message = (event: MessageEvent) => {
    const data = event.data;
    if (event.source !== this.frame?.contentWindow || event.origin !== location.origin || !data || data.channel !== 'showcase-native-camera' || data.id !== this.frameId) return;
    if (data.state === 'booting' || data.state === 'ready') {
      if (this._hass) this.bridge()?.setHass(this._hass);
      this.bridge()?.setPreview(this.preview);
      if (data.state === 'ready') { clearTimeout(this.timer); this.loading = false; this.requestUpdate(); }
    } else if (data.state === 'resize' && typeof data.height === 'number' && Number.isFinite(data.height)) {
      this.frame!.style.height = `${Math.max(120, Math.min(2000, data.height + 2))}px`;
    } else if (data.state === 'error') {
      this.fail(`Ironoxx native camera could not load: ${typeof data.message === 'string' ? data.message : 'unknown error'}`);
    }
  };
  private fail(message: string): void { this.destroyFrame(); this.error = message; this.requestUpdate(); }
  private start(): void {
    if (!this.isConnected || !this._hass || this.preview || this.frame || this.error) return;
    const printers = discoverPrinters(this._hass);
    const device = this.config.device ?? (printers.length === 1 ? printers[0].id : undefined);
    if (!device) { this.fail('Select one configured Ironoxx printer before opening its native camera.'); return; }
    const iframe = document.createElement('iframe'); this.frame = iframe;
    const id = this.frameId = `camera-${++nextFrame}`;
    iframe.title = 'Ironoxx native WebRTC camera';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture'; iframe.allowFullscreen = true;
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-modals allow-presentation');
    const styles = getComputedStyle(this);
    const theme = Object.fromEntries(THEME_TOKENS.map(name => [name, styles.getPropertyValue(name)]).filter(([, value]) => value.trim()));
    const config = { ...officialCardConfig(device, ['stage'], false, this.config), camera_webrtc: 'auto', camera_ha_stream: 'off', camera_mode: 'auto' };
    const runtime = new URL(import.meta.url); runtime.hash = 'showcase-native-camera';
    iframe.srcdoc = cameraFrameDocument({ id, resource: compatibility.frontendResource, tag: compatibility.sectionCard, config, theme, origin: location.origin }, runtime.href);
    this.loading = true; this.requestUpdate();
    void this.updateComplete.then(() => {
      if (this.frame !== iframe || !this.isConnected || this.preview) return;
      this.renderRoot.querySelector('#frame')?.replaceChildren(iframe);
      this.timer = setTimeout(() => this.fail('Ironoxx native camera timed out. Check its installed frontend resource, browser frame/script policy and reload or retry.'), 10000);
    });
  }
  private retry() { this.error = ''; this.start(); }
  protected override render() {
    return html`${this.preview ? html`<div class="status">Native camera paused while editing.</div>` : ''}${this.loading ? html`<div class="status" role="status">Loading Ironoxx native camera…</div>` : ''}${this.error ? html`<div class="status" role="alert">${this.error}<br><button @click=${this.retry}>Retry camera</button></div>` : ''}<div id="frame"></div>`;
  }
}
