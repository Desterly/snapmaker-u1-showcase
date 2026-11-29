import { css, html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { keyed } from 'lit/directives/keyed.js';
import { ProviderElement } from '../components/provider-element';
import { normalizeConfig, DEFAULTS, type ShowcaseConfig, type Visual } from '../config';
import { studioDiagram } from '../graphics/studio';
import { studioPhotoOverlay } from '../graphics/studio-photo';
import { cutawayDiagram } from '../graphics/cutaway';
import { reading, temperature, safeColor } from '../graphics/format';
import type { HomeAssistant, PrinterModel } from '../types';

export class ShowcaseCard extends ProviderElement {
  protected config: ShowcaseConfig = normalizeConfig({});
  protected defaultVisualization: Visual = 'studio';
  private popupOpen = false;
  private failedImage?: string;
  private pane: 'controls' | 'filament' = 'controls';
  protected override get selectedDevice(): string | undefined { return this.config.device; }
  static getConfigElement(): HTMLElement { return document.createElement('snapmaker-u1-showcase-editor'); }
  static getStubConfig(hass?: HomeAssistant): Record<string, unknown> { return { visualization: 'studio' }; }
  set configuration(config: unknown) { this.setConfig(config); }
  setConfig(config: unknown): void {
    const value = typeof config === 'object' && config ? config : {};
    const next = normalizeConfig({ visualization: this.defaultVisualization, ...value });
    if (next.printer_image !== this.config.printer_image) this.failedImage = undefined;
    this.config = next; this.refreshProvider();
  }
  getCardSize(): number { return 7; }
  getGridOptions(): Record<string, unknown> { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  protected openControls(): void { if (this.preview || !this.config.popup.enabled) return; this.popupOpen = true; this.pane = 'controls'; this.requestUpdate(); }
  private _preview = false;
  set preview(value: boolean) { this._preview = !!value; if (value) this.closePopup(); }
  get preview(): boolean { return this._preview; }
  set editMode(value: boolean) { this.preview = value; }
  get editMode(): boolean { return this.preview; }
  private closePopup(): void { this.popupOpen = false; this.requestUpdate(); void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLButtonElement>('.printer')?.focus()); }
  override disconnectedCallback(): void { this.popupOpen = false; this.requestUpdate(); super.disconnectedCallback(); }
  protected override updated(): void {
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog');
    if (dialog && this.popupOpen && !dialog.open) dialog.showModal();
  }
  static override styles = css`
    :host{display:block;min-width:0;--showcase-accent:#ee8368}*{box-sizing:border-box}article{container-type:inline-size;border:1px solid var(--divider-color,#dce1e6);border-radius:20px;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#202a36);padding:18px;font-family:var(--primary-font-family,system-ui);box-shadow:0 4px 22px #14243a08}
    .light{--primary-text-color:#202a36;--secondary-text-color:#657384;--ha-card-background:#fff;--card-background-color:#fff;--divider-color:#dce1e6}
    .dark{--primary-text-color:#e6ecf2;--secondary-text-color:#a5b2c1;--ha-card-background:#202a36;--card-background-color:#202a36;--divider-color:#3e4b5a}
    header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}.eyebrow{font-size:10px;letter-spacing:.19em;font-weight:700;color:var(--secondary-text-color,#657384);text-transform:uppercase}h2{font-size:19px;font-weight:680;letter-spacing:-.025em;margin:4px 0 0}.state{display:flex;align-items:center;gap:6px;font-size:11px;padding:6px 9px;border:1px solid var(--divider-color,#dce1e6);border-radius:30px;white-space:nowrap}.dot{width:6px;height:6px;border-radius:100%;background:var(--showcase-accent)}.offline .dot{background:#8a94a2}
    .figure{position:relative;overflow:hidden;border-radius:12px;background:#141d27}.printer{display:block;width:100%;padding:0;border:0;background:none;color:inherit;cursor:pointer;text-align:inherit}.printer:disabled{cursor:default}.printer:focus-visible{outline:3px solid var(--showcase-accent);outline-offset:-4px}.printer svg{display:block;width:100%;height:auto}.figure-caption{position:absolute;bottom:10px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;pointer-events:none;font-size:10px;color:#cbd6df}.figure-caption span{padding:4px 8px;background:#111c29dd;border:1px solid #ffffff20;border-radius:7px}.figure-caption .mounted{color:#f8d3b8}
    .axes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}.axis{font-size:12px}.axis div{display:flex;justify-content:space-between;gap:4px}.axis b{font-size:10px;font-weight:650}.track{height:3px;background:var(--divider-color,#dce1e6);border-radius:10px;margin-top:7px;overflow:hidden}.fill{display:block;height:3px;border-radius:10px;background:var(--axis-color);max-width:100%}.axis small{color:var(--secondary-text-color,#657384);font-size:9px}.tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.tool{border:1px solid var(--divider-color,#dce1e6);border-radius:10px;min-width:0;padding:9px 7px}.tool.mounted{border-color:var(--showcase-accent)}.tool-head{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700}.swatch{width:9px;height:9px;border-radius:50%;background:var(--filament);box-shadow:inset 0 0 0 1px #0002}.material{font-size:10px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:var(--secondary-text-color,#657384);margin-top:5px}.temp{font-variant-numeric:tabular-nums;font-size:12px;margin-top:5px}.position{font-size:9px;color:var(--secondary-text-color,#657384);margin-top:4px}.selected{color:var(--showcase-accent)}footer{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--divider-color,#dce1e6);margin-top:15px;padding-top:13px}.odometer{font-size:13px;font-variant-numeric:tabular-nums;font-weight:650}.odometer small{font-size:9px;color:var(--secondary-text-color,#657384);font-weight:400;margin-left:3px}.hint{font-size:10px;color:var(--secondary-text-color,#657384)}.notice{margin:11px 0 0;border-left:2px solid var(--showcase-accent);padding:2px 0 2px 10px;font-size:11px;line-height:1.5;color:var(--secondary-text-color,#657384)}.setup{padding:20px 5px;min-height:150px;line-height:1.6}.waiting{color:var(--secondary-text-color,#657384)}
    dialog{box-sizing:border-box;width:min(880px,calc(100vw - 24px));max-height:calc(100dvh - 32px);padding:0;border:1px solid var(--divider-color,#aab);border-radius:18px;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#233143);box-shadow:0 25px 100px #0006}dialog::backdrop{background:#09111caa;backdrop-filter:blur(3px)}.popup-header{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:20px 22px 12px}.close{font:24px system-ui;border:0;background:transparent;color:inherit;cursor:pointer;padding:4px 10px;border-radius:7px}nav{display:flex;gap:8px;padding:0 22px 15px;border-bottom:1px solid var(--divider-color,#ddd)}nav button{border:1px solid var(--divider-color,#ccd);background:transparent;color:inherit;border-radius:8px;padding:8px 14px;font:13px system-ui;cursor:pointer}nav button[aria-pressed=true]{background:var(--showcase-accent);border-color:var(--showcase-accent);color:#18212b}.popup-body{padding:16px;min-height:80px}.popup-note{padding:0 22px 16px;margin:0;font:11px/1.5 system-ui;color:var(--secondary-text-color,#657384)}
    @container(max-width:360px){article{padding:12px}.axes{gap:8px}.tools{grid-template-columns:repeat(2,minmax(0,1fr))}.figure-caption{font-size:8px;bottom:6px;left:6px;right:6px}.figure-caption span{padding:3px 5px}h2{font-size:17px}footer{align-items:start;flex-direction:column;gap:5px}}

    .photo{position:relative;aspect-ratio:3/2;isolation:isolate;background:#121212}.photo img{display:block;width:100%;height:100%;object-fit:contain}.photo-overlay{position:absolute;inset:0;pointer-events:none}.photo-overlay svg{width:100%;height:100%}.figure-odometer{position:absolute;bottom:10px;left:10px;background:#121212dc;border:1px solid #ffffff28;border-radius:5px;padding:5px 7px;color:#f3ece7;pointer-events:none}.figure-odometer .odometer{font-size:10px}.figure-odometer small{font-size:8px;color:#beb8b3}
    .dark{--primary-text-color:#ede9e4;--secondary-text-color:#a6a19b;--ha-card-background:#1c1c1c;--card-background-color:#1c1c1c;--divider-color:#353535}
    .compact{padding:10px;border-radius:12px;box-shadow:none}.compact header{margin-bottom:9px;gap:8px}.compact .eyebrow{display:none}.compact h2{font-size:14px;margin:0;letter-spacing:0;font-weight:650}.compact .state{padding:3px 7px;font-size:9px}.compact .figure{border-radius:6px;background:#111}.compact .figure-caption{font-size:8px;bottom:7px;left:auto;right:7px}.compact .figure-caption>span:first-child{display:none}.compact .figure-caption .mounted{max-width:230px;white-space:normal;color:#e6c4b1;padding:3px 5px}.compact .axes{margin:9px 0;gap:9px}.compact .axis{font-size:9px}.compact .axis b{font-size:9px}.compact .track,.compact .fill{height:2px}.compact .track{margin-top:4px}.compact .axis small{font-size:8px}.compact .tools{gap:4px;grid-template-columns:repeat(4,minmax(0,1fr))}.compact .tool{padding:5px 4px;background:#ffffff04;border-radius:5px}.compact .tool-head{font-size:9px;gap:3px}.compact .swatch{width:6px;height:6px}.compact .temp{font-size:10px;margin-top:4px}.compact .temp .hint{font-size:8px}.compact .material,.compact .position,.compact footer{display:none}.compact .notice{font-size:10px;margin-top:8px}
  `;
  private renderPopup() {
    if (!this.popupOpen) return nothing;
    const device = this.inspection?.printer?.id;
    const sections = this.config.popup[this.pane];
    return html`<dialog class=${this.config.appearance} style=${`--showcase-accent:${this.config.accent_color}`} aria-label="Printer controls" @cancel=${() => this.closePopup()} @close=${() => { if (this.popupOpen) this.closePopup(); }} @click=${(e: MouseEvent) => { if (e.target === e.currentTarget) this.closePopup(); }}>
      <div class="popup-shell" @click=${(e: Event) => e.stopPropagation()}><div class="popup-header"><div><div class="eyebrow">${this.inspection?.printer?.name ?? 'Choose a printer'}</div><h2>Printer controls</h2></div><button class="close" aria-label="Close controls" @click=${this.closePopup}>×</button></div>
      <nav aria-label="Control panes">${(['controls', 'filament'] as const).map(pane => html`<button aria-pressed=${this.pane === pane} @click=${() => { this.pane = pane; this.requestUpdate(); }}>${pane === 'controls' ? 'Controls' : 'Filament & heat'}</button>`)}</nav>
      <div class="popup-body">${!device ? html`<p>Choose an Ironoxx printer in the visual editor first.</p>` : !sections.length ? html`<p>No sections selected for this pane. Configure the popup in the visual editor.</p>` : keyed(this.pane, html`<snapmaker-u1-showcase-official .hass=${this.providerHass} .configuration=${{ device, sections, camera: this.config.camera, appearance: this.config.appearance, accent_color: this.config.accent_color, compact: true }}></snapmaker-u1-showcase-official>`)}</div><p class="popup-note">Controls are provided by the official Ironoxx integration. Its safety checks and confirmations apply.</p></div></dialog>`;
  }
  protected renderFigure(model: PrinterModel) {
    const cfg = this.config, axes = ['x', 'y', 'z'] as const;
    const photo = cfg.visualization === 'studio' && cfg.printer_image && this.failedImage !== cfg.printer_image;
    const graphic = cfg.visualization === 'cutaway' ? cutawayDiagram(model) : studioDiagram(model);
    return html`<div class="figure"><button class="printer" aria-label="Open printer controls" ?disabled=${!cfg.popup.enabled} @click=${this.openControls}>${photo ? html`<div class="photo"><img src=${cfg.printer_image!} alt="Snapmaker U1 Studio printer" referrerpolicy="no-referrer" @error=${() => { this.failedImage = cfg.printer_image; this.requestUpdate(); }}><div class="photo-overlay">${unsafeSVG(studioPhotoOverlay(model, cfg.printer_image!))}</div></div>` : unsafeSVG(graphic)}</button>
      ${cfg.density === 'compact' && cfg.show_odometer ? html`<div class="figure-odometer">${this.renderOdometer(model)}</div>` : nothing}<div class="figure-caption"><span>${cfg.visualization === 'studio' ? 'STUDIO' : 'CUTAWAY'} · ${model.online ? 'LIVE TELEMETRY' : 'LAST-KNOWN MATERIALS'}</span><span class="mounted">${model.mounted === null ? 'Mounted tool unknown' : `T${model.mounted} · Mounted`}${model.speed !== null ? ` · ${reading(model.speed)} mm/s` : ''}${model.flow !== null ? ` · ${reading(model.flow)}% flow` : ''}</span></div></div>
      <div class="axes">${axes.map((axis, i) => {
        const value = model.axes[i], [min, max] = cfg.axis_limits[axis];
        const width = value === null ? 0 : Math.max(0, Math.min(100, 100 * (value - min) / (max - min)));
        return html`<div class="axis" style=${`--axis-color:${['#d99c7b', '#83b3a2', '#91adca'][i]}`} title=${`Display range ${min} to ${max} mm; does not control motion`}><div><b>${axis.toUpperCase()}</b><span data-axis=${axis}>${reading(value, 2)} <small>mm</small></span></div><div class="track"><i class="fill" style=${`width:${width}%`}></i></div></div>`;
      })}</div><div class="tools">${model.heads.map(head => html`<div class=${`tool ${head.position === 'active' ? 'mounted' : ''}`} style=${`--filament:${safeColor(head.color)}`}><div class="tool-head"><i class="swatch"></i>T${head.index}${head.selected ? html`<span class="selected" title="Firmware selection, distinct from physical mount">◇</span>` : nothing}</div><div class="material" title=${head.material ?? 'Material unknown'}>${head.material ?? 'Unknown material'}</div><div class="temp">${temperature(head.temperature)} <span class="hint">/ ${temperature(head.target)}</span></div><div class="position">${head.position === 'active' ? 'Mounted' : head.position === 'parked' ? 'Docked' : 'Position unknown'}${head.inHead === false && head.spoolKnown ? ' · feeder only' : ''}</div></div>`)}</div>`;
  }
  private renderOdometer(model: PrinterModel) {
    return html`<div class="odometer" data-testid="odometer">${reading(model.hours, 1)}<small>HOURS</small> &nbsp; ${reading(this.config.jobs === 'completed' ? model.completedJobs : model.totalJobs)}<small>${this.config.jobs === 'completed' ? 'COMPLETED' : 'TOTAL JOBS'}</small></div>`;
  }
  protected override render() {
    const cfg = this.config, model = this.inspection?.model;
    const label = !model?.online ? 'Offline' : model.machineState && !['idle', 'printing'].includes(model.machineState) ? model.machineState.replaceAll('_', ' ') : model.status ?? 'Status unknown';
    return html`<article class=${`${cfg.appearance} ${cfg.density} ${model?.online ? '' : 'offline'}`} style=${`--showcase-accent:${cfg.accent_color}`}><header><div><div class="eyebrow">${model?.name ?? 'Snapmaker U1'} / SHOWCASE</div><h2>${cfg.name || 'Tools & material'}</h2></div><span class="state"><i class="dot"></i>${label}</span></header>
      ${model ? this.renderFigure(model) : html`<div class="setup waiting">${!this._hass ? 'Waiting for Home Assistant…' : 'Choose a configured Ironoxx printer in the visual editor. See the diagnostics below.'}</div>`}
      ${model ? html`<footer>${cfg.show_odometer && cfg.density !== 'compact' ? this.renderOdometer(model) : nothing}<span class="hint">${cfg.popup.enabled ? 'Tap printer for official controls ↗' : 'Read-only visualization'}</span></footer>` : ''}
      ${this.registryError ? html`<p class="notice" role="alert">${this.registryError}</p>` : ''}
      ${this.inspection?.diagnostics.map(d => html`<p class="notice" data-code=${d.code} role=${d.level === 'error' ? 'alert' : 'status'}>${d.message}</p>`)}
    </article>${this.renderPopup()}`;
  }
}
export class CutawayCard extends ShowcaseCard {
  protected override defaultVisualization: Visual = 'cutaway';
  static override getStubConfig(): Record<string, unknown> { return { visualization: 'cutaway' }; }
}
