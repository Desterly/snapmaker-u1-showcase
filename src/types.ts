/** Minimal documented HA surface plus version-tested provider registry metadata. */
export interface State {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}
export interface RegistryEntity {
  entity_id: string;
  platform?: string;
  device_id?: string | null;
  translation_key?: string | null;
  disabled_by?: string | null;
}
export interface Device {
  id: string;
  name?: string;
  name_by_user?: string | null;
  sw_version?: string;
  configuration_url?: string;
}
export interface HomeAssistant {
  states: Record<string, State>;
  entities?: Record<string, RegistryEntity>;
  devices?: Record<string, Device>;
  config?: { version?: string; components?: string[] };
  user?: { is_admin?: boolean };
  connected?: boolean;
  connection?: object;
  callWS?: <T = unknown>(message: Record<string, unknown>) => Promise<T>;
  callService?: (...args: unknown[]) => Promise<unknown>;
}
export interface CardElement extends HTMLElement {
  hass?: HomeAssistant;
  preview?: boolean;
  editMode?: boolean;
  setConfig?: (config: Record<string, unknown>) => void;
  getCardSize?: () => number | Promise<number>;
}
export interface CardHelpers {
  createCardElement: (config: Record<string, unknown>) => CardElement;
}
declare global {
  interface Window {
    loadCardHelpers?: () => Promise<CardHelpers>;
    customCards?: { type: string; name: string; description: string; preview: boolean }[];
    customStrategies?: { type: string; strategyType: string; name: string; description: string }[];
  }
}
export type Role = 'machine' | 'filaments' | 'statistics' | 'files';
export interface Printer { id: string; name: string; version: string | null; roles: Partial<Record<Role, RegistryEntity>> }
export type HeadPosition = 'active' | 'parked' | 'unknown';
export interface Head {
  index: number; position: HeadPosition; selected: boolean; color: string | null;
  material: string | null; spoolKnown: boolean; inHead: boolean | null;
  temperature: number | null; target: number | null;
}
export interface PrinterModel {
  device: string; name: string; entryId: string | null; version: string | null;
  online: boolean; status: string | null; machineState: string | null;
  heads: Head[]; mounted: number | null; selected: number | null;
  axes: (number | null)[]; bed: { current: number | null; target: number | null };
  speed: number | null; flow: number | null;
  job: { filename: string | null; progress: number | null; layer: number | null; totalLayers: number | null; elapsedMinutes: number | null; remainingMinutes: number | null; eta: string | null; thumbnail: string | null };
  hours: number | null; totalJobs: number | null; completedJobs: number | null;
}
export interface Diagnostic { code: string; message: string; level: 'info' | 'warning' | 'error' }
export interface Inspection { printers: Printer[]; printer: Printer | null; model: PrinterModel | null; diagnostics: Diagnostic[] }
