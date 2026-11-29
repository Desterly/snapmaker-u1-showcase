import type { CardElement, HomeAssistant } from '../types';

export interface CameraBridge {
  setHass(hass: HomeAssistant): void;
  setPreview(preview: boolean): void;
}
export interface CameraWindow extends Window { showcaseCamera?: CameraBridge }
export interface CameraFrameOptions {
  id: string;
  resource: string;
  tag: string;
  config: Record<string, unknown>;
  theme: Record<string, string>;
  origin: string;
}

/** Runs in a separate browser realm; the installed provider still owns playback. */
export function cameraFrameBoot(options: CameraFrameOptions): void {
  const send = (state: string, extra: Record<string, unknown> = {}) => parent.postMessage({
    channel: 'showcase-native-camera', id: options.id, state, ...extra
  }, options.origin);
  for (const [name, value] of Object.entries(options.theme)) document.documentElement.style.setProperty(name, value);

  // Original line icons implement only the public visual interface needed by the
  // isolated camera stage. No private HA component modules or provider DOM access.
  class CameraIcon extends HTMLElement {
    static observedAttributes = ['icon'];
    connectedCallback() { this.draw(); }
    attributeChangedCallback() { this.draw(); }
    private draw() {
      const paths: Record<string, string> = {
        'mdi:pause': '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
        'mdi:play': '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
        'mdi:stop': '<path d="M5 5h14v14H5z" fill="currentColor" stroke="none"/>',
        'mdi:lightbulb': '<path d="M8 17h8M9 21h6M8 14a7 7 0 1 1 8 0l-1 3H9z"/>',
        'mdi:magnify-plus-outline': '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8M10 6v8"/>',
        'mdi:magnify-minus-outline': '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8"/>',
        'mdi:fullscreen': '<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',
        'mdi:camera-off': '<path d="M3 7h12l6 3v10H3zM2 2l20 20"/>',
        'mdi:layers-triple-outline': '<path d="M2 8l10-6 10 6-10 6zM2 13l10 6 10-6M2 18l10 5 10-5"/>',
        'mdi:timer-sand': '<path d="M6 2h12M6 22h12M8 2v5l8 10v5M16 2v5L8 17v5"/>',
        'mdi:flag-checkered': '<path d="M4 22V3h15v12H4M9 3v12M14 3v12M4 9h15"/>'
      };
      this.setAttribute('aria-hidden', 'true');
      this.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:var(--mdc-icon-size,20px);height:var(--mdc-icon-size,20px);vertical-align:middle;flex:none';
      const shape = paths[this.getAttribute('icon') ?? ''] ?? '<path d="M12 3l10 18H2zM12 9v5M12 17v.1"/>';
      this.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
    }
  }
  customElements.define('ha-icon', CameraIcon);

  let card: CardElement | undefined;
  let latestHass: HomeAssistant | undefined;
  let preview = false;
  let firstHass: (() => void) | undefined;
  const hassReady = new Promise<void>(resolve => { firstHass = resolve; });
  (window as unknown as CameraWindow).showcaseCamera = {
    setHass(hass) {
      latestHass = hass;
      firstHass?.(); firstHass = undefined;
      if (card) {
        try { card.hass = hass; }
        catch (error) { send('error', { message: error instanceof Error ? error.message : String(error) }); }
      }
    },
    setPreview(value) {
      preview = value;
      if (card) { card.preview = value; card.editMode = value; }
    }
  };
  send('booting');
  void (async () => {
    try {
      // External installed module, evaluated in this frame. Never bundled/copied.
      await import(options.resource);
      if (!customElements.get(options.tag)) throw new Error('Official camera card did not register. Check the Ironoxx frontend resource and reload.');
      await hassReady;
      card = document.createElement(options.tag) as CardElement;
      if (!card.setConfig) throw new Error('Official camera card does not support the HA card interface.');
      card.setConfig(options.config);
      card.preview = preview; card.editMode = preview; card.hass = latestHass;
      document.body.append(card);
      const observer = new ResizeObserver(() => send('resize', { height: Math.ceil(card!.getBoundingClientRect().height) }));
      observer.observe(card);
      addEventListener('pagehide', () => observer.disconnect(), { once: true });
      send('ready');
    } catch (error) { send('error', { message: error instanceof Error ? error.message : String(error) }); }
  })();
}

export function cameraFrameDocument(options: CameraFrameOptions, runtime: string): string {
  const serialized = JSON.stringify(options).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const source = runtime.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
  // A transparent frame can get a white browser canvas when HA uses a dark
  // color scheme. Paint the inherited card surface behind the official controls.
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;background:var(--ha-card-background,var(--card-background-color,#1c1c1c));color:var(--primary-text-color);font-family:var(--primary-font-family,system-ui);overflow:hidden}ha-card{background:var(--ha-card-background,var(--card-background-color));border-radius:var(--ha-card-border-radius,10px)}</style></head><body><script type="application/json" id="showcase-camera-options">${serialized}<\/script><script type="module" src="${source}"><\/script></body></html>`;
}
