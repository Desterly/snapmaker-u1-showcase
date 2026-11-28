import { html } from 'lit';
import { ShowcaseEditor } from './editor';
import { generateDashboard } from './dashboard';
import type { HomeAssistant } from './types';

export class StrategyEditor extends ShowcaseEditor {
  private exporting = false;
  private async exportDashboard(): Promise<void> {
    if (!this.hass || this.exporting) return;
    this.exporting = true;
    try {
      const dashboard = await generateDashboard(this.config, this.hass, true);
      if (!dashboard.views.some(v => v.path === 'upstream')) throw new Error('Choose a configured printer before exporting.');
      const url = URL.createObjectURL(new Blob([JSON.stringify(dashboard, null, 2) + '\n'], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = 'snapmaker-u1-showcase-dashboard.json'; link.click();
      // Give the browser time to start the download before revoking its object URL.
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { this.error = error instanceof Error ? error.message : String(error); }
    finally { this.exporting = false; this.requestUpdate(); }
  }
  protected override render() {
    return html`${super.render()}<fieldset><legend>Managed or your own</legend><p>Managed dashboards regenerate from these options. Export a snapshot to customize individual cards in a separate dashboard.</p><button type="button" ?disabled=${!this.hass || this.exporting} @click=${this.exportDashboard}>Download editable dashboard</button><p><small>Downloads configuration only. It does not create or replace a dashboard. See INSTALLATION.md for the optional conversion steps.</small></p></fieldset>`;
  }
}
export class ShowcaseStrategy extends HTMLElement {
  static configRequired = true;
  static registryDependencies = ['entities', 'devices'];
  static getConfigElement(): HTMLElement { return document.createElement('snapmaker-u1-showcase-strategy-editor'); }
  static getCreateSuggestions(): Record<string, string> { return { title: 'Snapmaker U1 Showcase', icon: 'mdi:printer-3d' }; }
  static generate(config: unknown, hass: HomeAssistant) { return generateDashboard(config, hass); }
}
