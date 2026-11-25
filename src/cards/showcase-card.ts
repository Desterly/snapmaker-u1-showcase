import { css, html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { ProviderElement } from '../components/provider-element';
import { normalizeConfig, DEFAULTS, type ShowcaseConfig, type Visual } from '../config';
import { studioDiagram } from '../graphics/studio';
import { cutawayDiagram } from '../graphics/cutaway';
import { reading, temperature, safeColor } from '../graphics/format';
import type { HomeAssistant, PrinterModel } from '../types';

export class ShowcaseCard extends ProviderElement {
  protected config: ShowcaseConfig = normalizeConfig({});
  protected defaultVisualization: Visual = 'studio';
  protected override get selectedDevice(): string | undefined { return this.config.device; }
  static getConfigElement(): HTMLElement { return document.createElement('snapmaker-u1-showcase-editor'); }
  static getStubConfig(hass?: HomeAssistant): Record<string, unknown> { return { visualization: 'studio' }; }
  setConfig(config: unknown): void {
    const value = typeof config === 'object' && config ? config : {};
    this.config = normalizeConfig({ visualization: this.defaultVisualization, ...value }); this.refreshProvider();
  }
  getCardSize(): number { return 7; }
  getGridOptions(): Record<string, unknown> { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  protected openControls(): void { this.dispatchEvent(new CustomEvent('showcase-open-controls', { bubbles: true, composed: true })); }
  static override styles = css`
    :host{display:block;min-width:0;--showcase-accent:#ee8368}*{box-sizing:border-box}article{container-type:inline-size;border:1px solid var(--divider-color,#dce1e6);border-radius:20px;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#202a36);padding:18px;font-family:var(--primary-font-family,system-ui);box-shadow:0 4px 22px #14243a08}
    article.light{--primary-text-color:#202a36;--secondary-text-color:#657384;--ha-card-background:#fff;--divider-color:#dce1e6}
    article.dark{--primary-text-color:#e6ecf2;--secondary-text-color:#a5b2c1;--ha-card-background:#202a36;--divider-color:#3e4b5a}
    header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}.eyebrow{font-size:10px;letter-spacing:.19em;font-weight:700;color:var(--secondary-text-color,#657384);text-transform:uppercase}h2{font-size:19px;font-weight:680;letter-spacing:-.025em;margin:4px 0 0}.state{display:flex;align-items:center;gap:6px;font-size:11px;padding:6px 9px;border:1px solid var(--divider-color,#dce1e6);border-radius:30px;white-space:nowrap}.dot{width:6px;height:6px;border-radius:100%;background:var(--showcase-accent)}.offline .dot{background:#8a94a2}
    .figure{position:relative;overflow:hidden;border-radius:12px;background:#141d27}.printer{display:block;width:100%;padding:0;border:0;background:none;color:inherit;cursor:pointer;text-align:inherit}.printer:disabled{cursor:default}.printer:focus-visible{outline:3px solid var(--showcase-accent);outline-offset:-4px}.printer svg{display:block;width:100%;height:auto}.figure-caption{position:absolute;bottom:10px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;pointer-events:none;font-size:10px;color:#cbd6df}.figure-caption span{padding:4px 8px;background:#111c29dd;border:1px solid #ffffff20;border-radius:7px}.figure-caption .mounted{color:#f8d3b8}
    .axes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}.axis{font-size:12px}.axis div{display:flex;justify-content:space-between;gap:4px}.axis b{font-size:10px;font-weight:650}.track{height:3px;background:var(--divider-color,#dce1e6);border-radius:10px;margin-top:7px;overflow:hidden}.fill{display:block;height:3px;border-radius:10px;background:var(--axis-color);max-width:100%}.axis small{color:var(--secondary-text-color,#657384);font-size:9px}.tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.tool{border:1px solid var(--divider-color,#dce1e6);border-radius:10px;min-width:0;padding:9px 7px}.tool.mounted{border-color:var(--showcase-accent)}.tool-head{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700}.swatch{width:9px;height:9px;border-radius:50%;background:var(--filament);box-shadow:inset 0 0 0 1px #0002}.material{font-size:10px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:var(--secondary-text-color,#657384);margin-top:5px}.temp{font-variant-numeric:tabular-nums;font-size:12px;margin-top:5px}.position{font-size:9px;color:var(--secondary-text-color,#657384);margin-top:4px}.selected{color:var(--showcase-accent)}footer{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--divider-color,#dce1e6);margin-top:15px;padding-top:13px}.odometer{font-size:13px;font-variant-numeric:tabular-nums;font-weight:650}.odometer small{font-size:9px;color:var(--secondary-text-color,#657384);font-weight:400;margin-left:3px}.hint{font-size:10px;color:var(--secondary-text-color,#657384)}.notice{margin:11px 0 0;border-left:2px solid var(--showcase-accent);padding:2px 0 2px 10px;font-size:11px;line-height:1.5;color:var(--secondary-text-color,#657384)}.setup{padding:20px 5px;min-height:150px;line-height:1.6}.waiting{color:var(--secondary-text-color,#657384)}
    @container(max-width:360px){article{padding:12px}.axes{gap:8px}.tools{grid-template-columns:repeat(2,minmax(0,1fr))}.figure-caption{font-size:8px;bottom:6px;left:6px;right:6px}.figure-caption span{padding:3px 5px}h2{font-size:17px}footer{align-items:start;flex-direction:column;gap:5px}}
  `;
  protected renderFigure(model: PrinterModel) {
    const cfg = this.config, axes = ['x', 'y', 'z'] as const;
    const graphic = cfg.visualization === 'cutaway' ? cutawayDiagram(model) : studioDiagram(model);
    return html`<div class="figure"><button class="printer" aria-label="Open printer controls" ?disabled=${!cfg.popup.enabled} @click=${this.openControls}>${unsafeSVG(graphic)}</button>
      <div class="figure-caption"><span>${cfg.visualization === 'studio' ? 'STUDIO' : 'CUTAWAY'} · ${model.online ? 'LIVE TELEMETRY' : 'LAST-KNOWN MATERIALS'}</span><span class="mounted">${model.mounted === null ? 'Mounted tool unknown' : `T${model.mounted} · Mounted`}${model.speed !== null ? ` · ${reading(model.speed)} mm/s` : ''}${model.flow !== null ? ` · ${reading(model.flow)}% flow` : ''}</span></div></div>
      <div class="axes">${axes.map((axis, i) => {
        const value = model.axes[i], [min, max] = cfg.axis_limits[axis];
        const width = value === null ? 0 : Math.max(0, Math.min(100, 100 * (value - min) / (max - min)));
        return html`<div class="axis" style=${`--axis-color:${['#d99c7b', '#83b3a2', '#91adca'][i]}`} title=${`Display range ${min} to ${max} mm; does not control motion`}><div><b>${axis.toUpperCase()}</b><span data-axis=${axis}>${reading(value, 2)} <small>mm</small></span></div><div class="track"><i class="fill" style=${`width:${width}%`}></i></div></div>`;
      })}</div><div class="tools">${model.heads.map(head => html`<div class=${`tool ${head.position === 'active' ? 'mounted' : ''}`} style=${`--filament:${safeColor(head.color)}`}><div class="tool-head"><i class="swatch"></i>T${head.index}${head.selected ? html`<span class="selected" title="Firmware selection, distinct from physical mount">◇</span>` : nothing}</div><div class="material" title=${head.material ?? 'Material unknown'}>${head.material ?? 'Unknown material'}</div><div class="temp">${temperature(head.temperature)} <span class="hint">/ ${temperature(head.target)}</span></div><div class="position">${head.position === 'active' ? 'Mounted' : head.position === 'parked' ? 'Docked' : 'Position unknown'}${head.inHead === false && head.spoolKnown ? ' · feeder only' : ''}</div></div>`)}</div>`;
  }
  protected override render() {
    const cfg = this.config, model = this.inspection?.model;
    const label = !model?.online ? 'Offline' : model.machineState && !['idle', 'printing'].includes(model.machineState) ? model.machineState.replaceAll('_', ' ') : model.status ?? 'Status unknown';
    return html`<article class=${`${cfg.appearance} ${model?.online ? '' : 'offline'}`} style=${`--showcase-accent:${cfg.accent_color}`}><header><div><div class="eyebrow">${model?.name ?? 'Snapmaker U1'} / SHOWCASE</div><h2>${cfg.name || 'Tools & material'}</h2></div><span class="state"><i class="dot"></i>${label}</span></header>
      ${model ? this.renderFigure(model) : html`<div class="setup waiting">${!this._hass ? 'Waiting for Home Assistant…' : 'Choose a configured Ironoxx printer in the visual editor. See the diagnostics below.'}</div>`}
      ${model ? html`<footer>${cfg.show_odometer ? html`<div class="odometer" data-testid="odometer">${reading(model.hours, 1)}<small>HOURS</small> &nbsp; ${reading(cfg.jobs === 'completed' ? model.completedJobs : model.totalJobs)}<small>${cfg.jobs === 'completed' ? 'COMPLETED' : 'TOTAL JOBS'}</small></div>` : nothing}<span class="hint">${cfg.popup.enabled ? 'Tap printer for official controls ↗' : 'Read-only visualization'}</span></footer>` : ''}
      ${this.registryError ? html`<p class="notice" role="alert">${this.registryError}</p>` : ''}
      ${this.inspection?.diagnostics.map(d => html`<p class="notice" data-code=${d.code} role=${d.level === 'error' ? 'alert' : 'status'}>${d.message}</p>`)}
    </article>`;
  }
}
export class CutawayCard extends ShowcaseCard {
  protected override defaultVisualization: Visual = 'cutaway';
  static override getStubConfig(): Record<string, unknown> { return { visualization: 'cutaway' }; }
}
