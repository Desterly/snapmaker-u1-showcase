import { css, html, nothing } from 'lit';
import { ProviderElement } from '../components/provider-element';
import { normalizeConfig, type ShowcaseConfig, type Panel } from '../config';
import { reading } from '../graphics/format';
import type { PrinterModel } from '../types';

const labels: Partial<Record<Panel,string>> = {toolheads:'Filament management',motion:'Motion & tools',climate:'Temperature & fans',maintenance:'Maintenance',mesh:'Bed mesh',system:'System',messages:'Messages'};
const duration = (minutes: number | null) => minutes === null ? '—' : minutes < 60 ? `${Math.round(minutes)} min` : `${Math.floor(minutes / 60)} h ${Math.round(minutes % 60)} min`;

/** Full-width presentation shell. Child controls remain unmodified official cards. */
export class LayoutCard extends ProviderElement {
  private config: ShowcaseConfig = normalizeConfig({});
  private jobOpen = false;
  protected override get selectedDevice(): string | undefined { return this.config.device; }
  static getConfigElement() { return document.createElement('snapmaker-u1-showcase-editor'); }
  setConfig(value: unknown): void { this.config = normalizeConfig(value); this.refreshProvider(); }
  getCardSize() { return 15; }
  set preview(value: boolean) { if(value) {this.jobOpen=false;this.requestUpdate();} this._preview=!!value; }
  private _preview = false;
  get preview() { return this._preview; }
  set editMode(value: boolean) { this.preview=value; }
  get editMode() { return this.preview; }
  override disconnectedCallback() { this.jobOpen=false;this.requestUpdate();super.disconnectedCallback(); }
  protected override updated() { const dialog=this.renderRoot.querySelector<HTMLDialogElement>('dialog');if(this.jobOpen && dialog && !dialog.open)dialog.showModal(); }
  private closeJob = () => {this.jobOpen=false;this.requestUpdate();void this.updateComplete.then(()=>this.renderRoot.querySelector<HTMLButtonElement>('.job-open')?.focus());};
  private official(panel: Panel | 'safety') {
    const cfg=this.config;
    return html`<snapmaker-u1-showcase-official .configuration=${{device:this.inspection?.printer?.id,camera:cfg.camera,sections:panel==='safety'?[]:[panel==='camera'?'stage':panel],safety:panel==='safety',emergency_stop:panel==='camera'?'hide':undefined,appearance:cfg.appearance,accent_color:cfg.accent_color,compact:true,camera_height:panel==='camera'?234:undefined}} .hass=${this.providerHass} .preview=${this.preview}></snapmaker-u1-showcase-official>`;
  }
  private lowerPanel(panel: Panel | 'safety') {
    return html`<section class=${`lower ${panel}`} aria-labelledby=${`heading-${panel}`}><h2 id=${`heading-${panel}`}>${panel==='safety'?'Safety':labels[panel] ?? panel}</h2><div class="control-surface">${this.official(panel)}</div></section>`;
  }
  private job(model: PrinterModel) {
    const job=model.job;
    const status=model.online ? model.status ?? 'Unknown' : 'Offline';
    return html`<article class="job card"><div class="card-heading"><h2>Print job</h2><span class="badge">${status}</span></div>
      <div class="progress-number">${reading(job.progress,1)}<small>%</small></div>
      <div class="progress-track" role="progressbar" aria-label="Print progress" aria-valuenow=${job.progress ?? nothing} aria-valuemin="0" aria-valuemax="100"><i style=${`width:${job.progress ?? 0}%`}></i></div>
      <div class="preview">${job.thumbnail ? html`<img src=${job.thumbnail} alt="Current print preview">` : html`<div class="empty-preview"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 10L67 25V55L40 70L13 55V25ZM13 25L40 41L67 25M40 41V70" fill="none" stroke="currentColor" stroke-width="1.3"/></svg><span>Print preview unavailable</span></div>`}</div>
      <div class="filename">${job.filename?.replace(/\.(gcode|3mf)$/i,'').split('/').at(-1) ?? (model.online?'No active file':'Printer offline')}</div>
      <dl><div><dt>Layer</dt><dd>${reading(job.layer)} / ${reading(job.totalLayers)}</dd></div><div><dt>Finish</dt><dd>${job.eta ? new Date(job.eta).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : '—'}</dd></div><div><dt>Remaining</dt><dd>${duration(job.remainingMinutes)}</dd></div><div><dt>Elapsed</dt><dd>${duration(job.elapsedMinutes)}</dd></div></dl>
      <button class="job-open" @click=${()=>{if(!this.preview){this.jobOpen=true;this.requestUpdate();}}}>Open official job controls <span>↗</span></button>
    </article>`;
  }
  protected override render() {
    const cfg=this.config, model=this.inspection?.model, device=this.inspection?.printer?.id;
    const panels=cfg.panels ?? (cfg.layout==='minimal'?['camera','job']:cfg.layout==='maintenance'?['toolheads','motion','climate','maintenance','mesh','system','messages']:['camera','job','toolheads','motion','climate']);
    const lower=(cfg.layout==='maintenance'?panels:panels.filter(p=>['toolheads','motion','climate'].includes(p))).filter(p=>!['camera','job','upstream'].includes(p));
    const heroConfig={...cfg,name:undefined,device};
    const state=model?.online?model.machineState ?? model.status ?? 'Unknown':'Offline';
    return html`<div class=${`surface ${cfg.appearance}`} style=${`--showcase-accent:${cfg.accent_color}`}><main>
      <header class="masthead"><div class="brand"><div class="eyebrow">SNAPMAKER U1 · ${cfg.layout==='maintenance'?'WORKSHOP':'LIVE WORKSPACE'}</div><h1><svg viewBox="0 0 30 32" aria-hidden="true"><path d="M3 2H27V8H23V20L15 28L7 20V8H3ZM2 30H14V32H2Z" fill="currentColor"/></svg>${cfg.name || 'U1 Showcase'}</h1></div><div class="status-cluster"><span class=${`status ${model?.online?'live':''}`}><i></i>${state.replaceAll('_',' ')}</span><span class="mounted">${model?.mounted === null || !model ? 'Mount unknown' : `T${model.mounted} mounted`}</span></div></header>
      ${!model ? html`<snapmaker-u1-showcase-diagnostics .configuration=${{device:cfg.device}} .hass=${this.providerHass}></snapmaker-u1-showcase-diagnostics>` : html`
        <div class=${`overview ${panels.includes('camera')?'has-camera':''}`} style=${`--overview-columns:${1+Number(panels.includes('camera'))+Number(panels.includes('job'))}`}>
          <div class="hero">${cfg.visualization==='cutaway' ? html`<snapmaker-u1-showcase-cutaway .configuration=${heroConfig} .hass=${this.providerHass} .preview=${this.preview}></snapmaker-u1-showcase-cutaway>` : html`<snapmaker-u1-showcase-studio .configuration=${heroConfig} .hass=${this.providerHass} .preview=${this.preview}></snapmaker-u1-showcase-studio>`}</div>
          ${panels.includes('camera')?html`<section class="camera card"><div class="card-heading"><h2>Printer camera</h2><span class="live-label">${cfg.camera.mode==='webrtc'?'WEBRTC PREFERRED':cfg.camera.mode==='still'?'STILL':'LIVE'}</span></div>${this.official('camera')}</section>`:nothing}
          ${panels.includes('job')?this.job(model):nothing}
        </div>
        <div class="section-heading"><span class="rule"></span><h2>${cfg.layout==='maintenance'?'Maintenance & diagnostics':'Printer workspace'}</h2><span class="rule"></span></div>
        <div class=${`lower-grid ${lower.includes('toolheads')?'has-filaments':''}`}>
          ${lower.includes('toolheads')?this.lowerPanel('toolheads'):nothing}
          <div class="workspace-rail">${this.lowerPanel('safety')}${lower.includes('motion')?this.lowerPanel('motion'):nothing}</div>
          ${lower.filter(panel=>!['toolheads','motion'].includes(panel)).map(panel=>this.lowerPanel(panel as Panel))}
        </div>
      `}
      <footer><span>Snapmaker U1 Showcase ${cfg.printer_image && cfg.visualization==='studio'?html`· <a href="https://github.com/Reaper2507/snapmaker-u1-homeassistant" target="_blank" rel="noopener noreferrer">Studio image: Reaper2507</a>`:nothing}</span><span>Controls provided by Ironoxx</span></footer>
      ${this.jobOpen && device ? html`<dialog aria-label="Official job controls" @cancel=${this.closeJob} @click=${(e:MouseEvent)=>{if(e.target===e.currentTarget)this.closeJob();}}><div class="dialog-heading"><h2>Print job</h2><button aria-label="Close job controls" @click=${this.closeJob}>×</button></div>${this.official('job')}</dialog>`:nothing}
    </main></div>`;
  }
  static override styles = css`
    :host{display:block;min-width:0}*{box-sizing:border-box}.surface{min-height:calc(100dvh - 112px);padding:24px 30px 18px;background:var(--primary-background-color,#111);color:var(--primary-text-color,#ece8e3);font:13px/1.45 var(--primary-font-family,system-ui);--showcase-surface:var(--ha-card-background,var(--card-background-color,#1c1c1c));--showcase-border:var(--divider-color,#353535);--showcase-muted:var(--secondary-text-color,#a6a19b)}
    .dark{background:#111;color:#ece8e3;--showcase-surface:#1c1c1c;--showcase-border:#353535;--showcase-muted:#99948e;--primary-text-color:#ece8e3;--secondary-text-color:#99948e;--ha-card-background:#1c1c1c;--card-background-color:#1c1c1c;--divider-color:#353535}.light{background:#f5f4f2;color:#242321;--showcase-surface:#fff;--showcase-border:#dedbd7;--showcase-muted:#77736d;--primary-text-color:#242321;--secondary-text-color:#77736d;--ha-card-background:#fff;--card-background-color:#fff;--divider-color:#dedbd7}
    main{max-width:1440px;margin:auto;min-width:0}.masthead{display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid var(--showcase-border);padding:0 0 20px;margin-bottom:22px}.eyebrow{color:var(--showcase-muted);font-size:9px;letter-spacing:.2em;font-weight:650;margin-bottom:4px}h1{color:var(--showcase-accent);display:flex;align-items:center;gap:10px;font-size:clamp(24px,2.4vw,34px);letter-spacing:-.04em;line-height:1.2;margin:0;font-weight:720}h1 svg{width:24px;height:30px;flex:none}.status-cluster{display:flex;align-items:center;gap:13px;font-size:10px}.status{border:1px solid var(--showcase-border);border-radius:30px;padding:5px 10px;text-transform:capitalize;display:flex;gap:6px;align-items:center}.status i{width:6px;height:6px;border-radius:50%;background:#8f8b85}.status.live i{background:var(--showcase-accent);box-shadow:0 0 8px color-mix(in srgb,var(--showcase-accent) 35%,transparent)}.mounted{color:var(--showcase-muted);white-space:nowrap}
    .overview{display:grid;grid-template-columns:repeat(var(--overview-columns,3),minmax(0,1fr));gap:20px;align-items:start}.hero,.camera,.job{min-width:0}.card{background:var(--showcase-surface);border:1px solid var(--showcase-border);border-radius:12px;overflow:hidden}.card-heading{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px 13px 9px}h2{font-size:13px;font-weight:650;line-height:1.5;margin:0;letter-spacing:0}.live-label{font-size:8px;letter-spacing:.12em;color:var(--showcase-muted)}.camera snapmaker-u1-showcase-official{display:block;margin:0 5px 5px}.job{padding:0 13px 11px}.job .card-heading{padding:12px 0 3px}.badge{background:color-mix(in srgb,var(--showcase-accent) 13%,transparent);color:var(--showcase-accent);border-radius:20px;font-size:8px;padding:3px 7px;text-transform:capitalize}.progress-number{font-size:34px;line-height:1.2;font-weight:700;letter-spacing:-.045em;color:var(--showcase-accent);font-variant-numeric:tabular-nums;margin:0 0 5px}.progress-number small{font-size:13px;letter-spacing:0;margin-left:3px}.progress-track{height:4px;border-radius:20px;background:var(--showcase-border);overflow:hidden}.progress-track i{display:block;height:100%;background:var(--showcase-accent);border-radius:20px}.preview{height:168px;background:linear-gradient(135deg,#ffffff06,#ffffff02);border-radius:7px;margin:10px 0;display:flex;align-items:center;justify-content:center;overflow:hidden}.preview img{display:block;width:100%;height:100%;min-height:0;object-fit:contain}.empty-preview{display:grid;place-items:center;color:var(--showcase-muted);font-size:9px;gap:5px}.empty-preview svg{height:62px;width:62px;opacity:.4}.filename{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:650;padding-bottom:9px;border-bottom:1px solid var(--showcase-border)}dl{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin:9px 0}dt{font-size:9px;color:var(--showcase-muted)}dd{margin:0;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}.job-open{width:100%;display:flex;justify-content:space-between;background:transparent;color:var(--showcase-muted);border:0;border-top:1px solid var(--showcase-border);padding:9px 0 0;font:10px system-ui;cursor:pointer}.job-open:hover{color:var(--showcase-accent)}
    .section-heading{display:flex;align-items:center;gap:14px;margin:27px 0 14px;color:var(--showcase-muted)}.section-heading h2{font-size:10px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}.rule{height:1px;background:var(--showcase-border);flex:1}.rule:first-child{flex:0;width:24px;flex-basis:24px}.lower-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.workspace-rail{display:grid;align-content:start;gap:20px;min-width:0}.lower-grid:not(.has-filaments) .workspace-rail{grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr))}.lower{min-width:0}.lower>h2{font-size:11px;color:var(--showcase-muted);margin:0 0 8px 3px}.lower.toolheads{grid-column:span 2}.lower.climate{grid-column:1/-1}.control-surface{background:var(--showcase-surface);border:1px solid var(--showcase-border);border-radius:12px;padding:8px;overflow:hidden}.lower.maintenance,.lower.mesh{grid-column:span 2}footer{display:flex;justify-content:space-between;gap:12px;font-size:9px;color:var(--showcase-muted);border-top:1px solid var(--showcase-border);margin-top:30px;padding-top:12px;opacity:.7}
    footer a{color:inherit;text-decoration:none}footer a:hover{text-decoration:underline}
    dialog{color:inherit;background:var(--showcase-surface);border:1px solid var(--showcase-border);border-radius:12px;width:min(740px,calc(100vw - 24px));max-height:calc(100dvh - 30px);padding:16px}dialog::backdrop{background:#000a;backdrop-filter:blur(3px)}.dialog-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.dialog-heading button{font:24px system-ui;border:0;background:none;color:inherit;cursor:pointer}
    @media(max-width:1000px){.surface{padding:20px}.overview{grid-template-columns:repeat(2,minmax(0,1fr))}.hero{grid-row:auto}.has-camera .job{grid-column:1/-1}.lower-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lower.toolheads{grid-column:1/-1}.workspace-rail{grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr))}.preview{height:130px}}
    @media(max-width:620px){.surface{padding:16px 12px}.masthead{align-items:flex-start;gap:10px;padding-bottom:15px;margin-bottom:16px}.eyebrow{font-size:7px}h1{font-size:23px;gap:7px}h1 svg{width:18px}.status-cluster{flex-direction:column;align-items:flex-end;gap:6px}.status{font-size:9px;padding:4px 7px}.mounted{font-size:8px}.overview,.lower-grid{grid-template-columns:minmax(0,1fr);gap:16px}.hero{grid-row:auto}.workspace-rail,.lower-grid:not(.has-filaments) .workspace-rail{grid-template-columns:minmax(0,1fr);gap:16px}.has-camera .job{grid-column:auto}.lower.toolheads,.lower.maintenance,.lower.mesh{grid-column:auto}.preview{height:180px}footer{font-size:8px}.section-heading{margin-top:22px}}
  `;
}
