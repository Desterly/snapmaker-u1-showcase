import compatibility from '../../compatibility.json';
import { css, html } from 'lit';
import { ProviderElement } from './provider-element';
import { VERSION, FULL_CARD, SECTION_CARD } from '../config';

export class DiagnosticCard extends ProviderElement {
  private device?: string;
  protected override get selectedDevice(): string | undefined { return this.device; }
  static override styles = css`
    :host{display:block}section{padding:20px;border:1px solid var(--divider-color,#ddd);border-radius:18px;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#222)}
    h2{margin:0 0 8px;font:600 20px system-ui}p,li{font:14px/1.6 system-ui}code{font-size:12px}button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid var(--divider-color,#bbb);background:transparent;color:inherit;cursor:pointer}.error{border-left:3px solid #cf6352;padding-left:10px}.info{color:var(--secondary-text-color,#667)}
  `;
  set configuration(config: Record<string, unknown>) { this.setConfig(config); }
  setConfig(config: Record<string, unknown>): void { this.device = typeof config.device === 'string' ? config.device : undefined; this.refreshProvider(); }
  static getStubConfig(): Record<string, never> { return {}; }
  getCardSize(): number { return 4; }
  getGridOptions(): Record<string, unknown> { return { columns: 12, rows: 'auto' }; }
  private check = () => this.requestUpdate();
  override connectedCallback(): void { super.connectedCallback(); window.addEventListener('showcase-provider-ready', this.check); }
  override disconnectedCallback(): void { window.removeEventListener('showcase-provider-ready', this.check); super.disconnectedCallback(); }
  protected override render() {
    const missing = [FULL_CARD, SECTION_CARD].filter(tag => !customElements.get(tag));
    return html`<section aria-label="Showcase diagnostics"><h2>Showcase diagnostics</h2>
      <p class="info">Version ${VERSION} · Adapter ${compatibility.adapterVersion} · Ironoxx 2.4.1 browser-contract target</p>
      ${!this._hass ? html`<p>Waiting for Home Assistant…</p>` : ''}
      ${this.registryError ? html`<p class="error">${this.registryError}</p>` : ''}
      ${this.inspection?.diagnostics.map(d => html`<p class=${d.level} data-code=${d.code}><strong>${d.code}</strong> · ${d.message}</p>`)}
      ${missing.length ? html`<p class="error">Official frontend not registered: ${missing.join(', ')}. It may still be loading. Install/configure Ironoxx, reload the frontend, or check its resource in Settings → Dashboards → Resources.</p>` : html`<p>Official full and section cards registered.</p>`}
      ${this.inspection?.model ? html`<p>Selected: ${this.inspection.model.name} · Provider ${this.inspection.model.version ?? 'unknown'} · ${this.inspection.model.online ? 'Live' : 'Offline'}</p>` : ''}
      <button @click=${() => this.refreshProvider()}>Recheck</button>
    </section>`;
  }
}
