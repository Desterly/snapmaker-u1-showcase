import { LitElement, css, html } from 'lit';
import { DEFAULTS, PANELS, normalizeConfig, type ShowcaseConfig } from './config';
import { discoverPrinters } from './data/ironoxx';
import type { HomeAssistant } from './types';

export class ShowcaseEditor extends LitElement {
  static override properties = { hass: { attribute: false }, config: { state: true }, error: { state: true } };
  declare hass?: HomeAssistant;
  private config: ShowcaseConfig = normalizeConfig({});
  private error = '';
  static override styles = css`
    :host{display:block;color:var(--primary-text-color,#222);font:14px/1.5 system-ui}fieldset{border:1px solid var(--divider-color,#ddd);border-radius:12px;margin:12px 0;padding:14px}legend{font-weight:650}label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:9px 0}select,input{font:inherit;color:inherit;background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#bbb);border-radius:7px;padding:8px;max-width:65%}input[type=number]{width:84px}input[type=checkbox]{accent-color:#db775e}.axes{display:flex;gap:12px;flex-wrap:wrap}.axes label{display:grid;gap:5px}.panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:4px 15px}.panels label{justify-content:flex-start}small{color:var(--secondary-text-color,#657)}.error{color:var(--error-color,#b33)}textarea{box-sizing:border-box;width:100%;min-height:130px;font:12px monospace;background:var(--card-background-color,#fff);color:inherit;border:1px solid var(--divider-color,#bbb);border-radius:8px;padding:8px}
  `;
  setConfig(value: unknown): void {
    try { this.config = normalizeConfig(value); this.error = ''; } catch (error) { this.error = String(error); }
  }
  private change(patch: Partial<ShowcaseConfig>): void {
    try {
      this.config = normalizeConfig({ ...this.config, ...patch }); this.error = '';
      this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: structuredClone(this.config) }, bubbles: true, composed: true }));
    } catch (error) { this.error = error instanceof Error ? error.message : String(error); }
  }
  private value(event: Event): string { return (event.target as HTMLInputElement).value; }
  protected override render() {
    const cfg = this.config, printers = this.hass ? discoverPrinters(this.hass) : [];
    return html`<div aria-label="Showcase visual editor">
      ${this.error ? html`<p role="alert" class="error">${this.error}</p>` : ''}
      <label>Printer<select aria-label="Printer" .value=${cfg.device ?? ''} @change=${(e: Event) => this.change({ device: this.value(e) || undefined })}><option value="">${printers.length === 1 ? `Automatic · ${printers[0].name}` : 'Choose a printer'}</option>${printers.map(p => html`<option value=${p.id}>${p.name}</option>`)}</select></label>
      ${!printers.length ? html`<small>Configure the official Ironoxx integration to discover printer devices.</small>` : ''}
      <label>Title<input aria-label="Title" .value=${cfg.name ?? ''} @change=${(e: Event) => this.change({ name: this.value(e) })}></label>
      <label>Visualization<select aria-label="Visualization" .value=${cfg.visualization} @change=${(e: Event) => this.change({ visualization: this.value(e) as ShowcaseConfig['visualization'] })}><option value="studio">Studio</option><option value="cutaway">Cutaway</option></select></label>
      <label>Dashboard layout<select aria-label="Dashboard layout" .value=${cfg.layout} @change=${(e: Event) => this.change({ layout: this.value(e) as ShowcaseConfig['layout'] })}><option value="full">Full</option><option value="minimal">Minimal</option><option value="maintenance">Maintenance</option></select></label>
      <label>Appearance<select aria-label="Appearance" .value=${cfg.appearance} @change=${(e: Event) => this.change({ appearance: this.value(e) as ShowcaseConfig['appearance'] })}><option value="theme">Follow Home Assistant</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <label>Accent<input type="color" aria-label="Accent" .value=${cfg.accent_color} @change=${(e: Event) => this.change({ accent_color: this.value(e) })}></label>
      <fieldset><legend>Display axis limits (mm)</legend><small>Hardware display preset only. Does not change or authorize printer motion.</small><div class="axes">${(['x', 'y', 'z'] as const).map(axis => html`<label>${axis.toUpperCase()} min / max${([0, 1] as const).map(i => html`<input type="number" step="0.1" aria-label=${`${axis.toUpperCase()} ${i ? 'max' : 'min'}`} .value=${String(cfg.axis_limits[axis][i])} @change=${(e: Event) => {
        const limits = structuredClone(cfg.axis_limits); limits[axis][i] = Number(this.value(e)); this.change({ axis_limits: limits });
      }}>`)}</label>`)}</div></fieldset>
      <label>Show odometer<input type="checkbox" aria-label="Show odometer" .checked=${cfg.show_odometer} @change=${(e: Event) => this.change({ show_odometer: (e.target as HTMLInputElement).checked })}></label>
      <label>Jobs counter<select aria-label="Jobs counter" .value=${cfg.jobs} @change=${(e: Event) => this.change({ jobs: this.value(e) as ShowcaseConfig['jobs'] })}><option value="completed">Successful completions</option><option value="total">Total attempts</option></select></label>
      <fieldset><legend>Popup</legend><label>Open on printer tap<input type="checkbox" aria-label="Enable popup" .checked=${cfg.popup.enabled} @change=${(e: Event) => this.change({ popup: { ...cfg.popup, enabled: (e.target as HTMLInputElement).checked } })}></label>
      ${(['controls', 'filament'] as const).map(key => html`<label>${key === 'controls' ? 'Controls sections' : 'Filament sections'}<input aria-label=${`${key} sections`} .value=${cfg.popup[key].join(', ')} @change=${(e: Event) => this.change({ popup: { ...cfg.popup, [key]: this.value(e).split(',').map(s => s.trim()).filter(Boolean) } })}></label>`)}
      <small>Comma-separated official sections, in order. Example: motion, climate, toolheads. No dashboard path is needed.</small></fieldset>
      <fieldset><legend>Included dashboard panels</legend><small>Empty selection uses the selected layout's defaults. The complete official card is always accessible.</small><div class="panels">${PANELS.filter(p => p !== 'upstream').map(panel => html`<label><input type="checkbox" .checked=${cfg.panels?.includes(panel) ?? false} @change=${(e: Event) => {
        const panels = new Set(cfg.panels ?? []); (e.target as HTMLInputElement).checked ? panels.add(panel) : panels.delete(panel); this.change({ panels: panels.size ? [...panels] : undefined });
      }}>${panel}</label>`)}</div></fieldset>
    </div>`;
  }
}
