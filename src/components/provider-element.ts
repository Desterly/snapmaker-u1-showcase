import { LitElement } from 'lit';
import type { HomeAssistant, Inspection } from '../types';
import { inspectPrinter, withRegistry } from '../data/ironoxx';

/** Shared HA lifecycle, not a shared printer connection. */
export class ProviderElement extends LitElement {
  protected _hass?: HomeAssistant;
  protected inspection?: Inspection;
  protected registryError = '';
  protected get selectedDevice(): string | undefined { return undefined; }
  private generation = 0;
  private registrySource: unknown = Symbol('uninitialized');
  private registryConnection?: object;
  private registryEntities?: HomeAssistant['entities'];
  set hass(value: HomeAssistant) {
    this._hass = value;
    if (this.registrySource !== value.entities || this.registryConnection !== value.connection) {
      this.registryEntities = undefined; this.registrySource = value.entities; this.registryConnection = value.connection;
      const generation = ++this.generation;
      void withRegistry(value).then(enriched => {
        if (generation !== this.generation || !this._hass) return;
        this.registryEntities = enriched.entities; this.registryError = ''; this.refreshProvider();
      }).catch(error => {
        if (generation !== this.generation) return;
        this.registryError = `Entity registry could not be read: ${error instanceof Error ? error.message : String(error)}. Check permissions, enable provider entities and reload.`;
        this.requestUpdate();
      });
    }
    this.refreshProvider();
  }
  get hass(): HomeAssistant | undefined { return this._hass; }
  protected get providerHass(): HomeAssistant | undefined {
    return this._hass ? { ...this._hass, entities: this.registryEntities ?? this._hass.entities } : undefined;
  }
  protected refreshProvider(): void {
    if (this._hass) this.inspection = inspectPrinter({ ...this._hass, entities: this.registryEntities ?? this._hass.entities }, this.selectedDevice);
    this.requestUpdate();
  }
}
