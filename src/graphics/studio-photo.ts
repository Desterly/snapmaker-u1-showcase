import type { PrinterModel } from '../types';
import { safeColor, temperature, temperatures } from './format';

/*!
 * Spool mask paths and image anchor positions adapted from Reaper2507's unique
 * Showcase visualization, revision 724a7c9. Copyright (c) 2026 Reaper2507 &
 * Contributors. MIT; see LICENSES/Reaper2507-MIT.txt. The raster is external.
 */
const masks = [
  'M352 273C369 273 385 275 404 276L365 475C354 475 347 477 342 466C331 443 327 405 328 368C330 329 336 290 352 273Z',
  'M323 539C333 538 346 540 360 539L343 636C341 649 345 672 352 689L368 755C348 756 335 756 326 751C311 741 303 712 301 683C298 636 306 566 323 539Z',
  'M1129 272C1144 272 1167 273 1180 271C1193 273 1201 306 1206 346C1210 393 1207 436 1198 461C1193 474 1182 476 1168 474L1129 272Z',
  'M1174 539C1188 537 1206 540 1213 538C1226 541 1237 584 1239 623C1243 676 1237 724 1228 747C1225 755 1207 756 1167 756L1184 687C1189 669 1193 656 1190 638L1174 539Z'
];
const anchors = [[.201,.288],[.183,.548],[.804,.288],[.827,.550]];
const tones = [[.21,.72,.07],[.03,.39,.66],[.68,.31,.08],[.45,.49,.06]];
const attribute = (value: string) => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
export function studioPhotoOverlay(data: PrinterModel, source: string): string {
  const tint = data.heads.map((head,i) => {
    const color = safeColor(head.color);
    const channels = [1,3,5].map(offset=>parseInt(color.slice(offset,offset+2),16)/255);
    const matrix = channels.flatMap(channel=>[...tones[i].map(weight=>(weight*(.15+.82*channel)).toFixed(5)),0,.018]).concat([0,0,0,1,0]).join(' ');
    return { definitions:`<clipPath id="studio-mask-${i}"><path d="${masks[i]}"/></clipPath><filter id="studio-tint-${i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${matrix}"/></filter>`, layer:`<g clip-path="url(#studio-mask-${i})"><use href="#studio-source" filter="url(#studio-tint-${i})"/></g>` };
  });
  const pill = (x: number, y: number, text: string, color = '#e6e1dc', width = 190) => `<g transform="translate(${x} ${y})"><rect x="${-width/2}" y="-26" width="${width}" height="50" rx="12" fill="#11100fea" stroke="${color}" stroke-opacity=".65" stroke-width="2"/><text text-anchor="middle" dominant-baseline="middle" fill="${color}" font-family="system-ui" font-size="27" font-weight="600">${text}</text></g>`;
  return `<svg viewBox="0 0 1536 1024" role="img" aria-label="Studio printer photograph with live spool colors, tool and temperature overlays">
    <defs><image id="studio-source" href="${attribute(source)}" width="1536" height="1024"/>${tint.map(t=>t.definitions).join('')}</defs>${tint.map(t=>t.layer).join('')}
    ${data.heads.map((head,i) => pill((.18 + i * .214) * 1536,72,`T${i} · ${temperature(head.temperature)} / ${temperature(head.target)}`, '#e6ddd4',244)).join('')}
    ${data.heads.map((head,i) => { const color=safeColor(head.color);return `<g transform="translate(${anchors[i][0]*1536} ${anchors[i][1]*1024})"><rect x="-68" y="-26" width="136" height="48" rx="10" fill="#11100fe8" stroke="${color}" stroke-width="3"/><circle cx="-37" cy="-2" r="9" fill="${color}"/><text x="14" y="7" fill="#fff" text-anchor="middle" font-family="system-ui" font-size="29" font-weight="700">T${i}</text></g>`; }).join('')}
    ${data.mounted !== null ? pill(.559*1536,.502*1024,`T${data.mounted} mounted`,'#ff795e',240) : ''}
    ${pill(.559*1536,.605*1024,`Bed ${temperatures(data.bed)}`,'#edd7b9',244)}
  </svg>`;
}
