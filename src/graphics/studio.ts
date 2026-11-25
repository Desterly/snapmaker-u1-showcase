import type { PrinterModel } from '../types';
import { safeColor, toolForeground, temperatures } from './format';

/** Original compact Studio vector: four corner spools, silver frame, amber bed. */
export function studioDiagram(data: PrinterModel): string {
  const spools = data.heads.map((head, index) => {
    const [x, y] = [[96, 148], [88, 272], [540, 148], [548, 272]][index];
    const color = safeColor(head.color);
    return `<g transform="translate(${x} ${y})"><path d="M0 0Q${x < 300 ? 30 : -30} -110 ${318 - x} ${116 - y}" fill="none" stroke="${color}" stroke-width="3" ${head.inHead ? '' : 'stroke-dasharray="5 5"'}/>
      <ellipse rx="34" ry="45" fill="#252b32" stroke="#92979e" stroke-width="3"/><ellipse rx="25" ry="35" fill="${color}"/>
      <ellipse rx="17" ry="26" fill="none" stroke="#e9edf0" opacity=".35"/><ellipse rx="8" ry="13" fill="#343b43" stroke="#a3abb5"/>
      <rect x="-20" y="49" width="40" height="21" rx="5" fill="${color}"/><text y="64" text-anchor="middle" fill="${toolForeground(color)}" font-family="system-ui" font-size="14" font-weight="700">T${index}</text></g>`;
  }).join('');
  const docks = data.heads.map(head => {
    const x = 215 + head.index * 67, color = safeColor(head.color);
    return `<g transform="translate(${x} 107)"><rect x="-21" y="-13" width="42" height="29" rx="6" fill="${color}"/><text y="7" text-anchor="middle" fill="${toolForeground(color)}" font-family="system-ui" font-size="16" font-weight="700">T${head.index}</text>
      <path d="M-15 23H15V51L0 64L-15 51Z" fill="${head.position === 'parked' ? '#6e7882' : '#202832'}" stroke="${head.selected ? '#9ccce8' : '#727e8c'}" stroke-dasharray="${head.position === 'parked' ? '0' : '4 3'}"/></g>`;
  }).join('');
  const head = data.mounted === null ? null : data.heads[data.mounted];
  const mounted = head ? `<g transform="translate(320 226)"><rect x="-28" y="-25" width="56" height="53" rx="10" fill="#3a4652" stroke="#ee8368" stroke-width="2"/><circle r="15" fill="${safeColor(head.color)}"/><path d="M-8 30H8L0 44Z" fill="#d6a56d"/><text y="6" text-anchor="middle" fill="${toolForeground(safeColor(head.color))}" font-family="system-ui" font-size="15" font-weight="700">T${head.index}</text></g>` : '';
  return `<svg viewBox="0 0 640 420" role="img" aria-label="Studio printer diagram with live filament colors and physical tool status">
    <defs><linearGradient id="studio-frame" x2="1" y2="1"><stop stop-color="#c3c9ce"/><stop offset=".5" stop-color="#64717d"/><stop offset="1" stop-color="#acb3b9"/></linearGradient><radialGradient id="studio-glow"><stop stop-color="#8a503a" stop-opacity=".5"/><stop offset="1" stop-color="#121b24" stop-opacity="0"/></radialGradient></defs>
    <rect width="640" height="420" rx="16" fill="#141d27"/><ellipse cx="320" cy="250" rx="240" ry="170" fill="url(#studio-glow)"/>
    <path d="M163 84L198 55H461L491 84V357H163Z" fill="#222c37" stroke="#7a8792" stroke-width="2"/>
    <rect x="182" y="100" width="287" height="237" fill="#101820"/>
    <path d="M187 274H455L469 307H178Z" fill="#87765a" stroke="#c5ad7b" stroke-width="2"/>
    <path d="M197 283H455M192 293H460M215 277L208 303M250 277V304M290 277V304M330 277V304M370 277V304M410 277V304" fill="none" stroke="#b8a786" opacity=".3"/>
    <path d="M172 84H482V351H172Z M185 100H468V334H185Z" fill="url(#studio-frame)" fill-rule="evenodd"/>
    <path d="M188 183H466" stroke="#8c98a3" stroke-width="6"/><path d="M190 191H464" stroke="#141b25" stroke-width="5"/>
    ${spools}${docks}${mounted}
    <text x="320" y="324" text-anchor="middle" fill="#e2d9bf" font-family="system-ui" font-size="15">Bed ${temperatures(data.bed)}</text>
    <rect x="175" y="353" width="305" height="27" rx="5" fill="#1e2936" stroke="#697785"/><text x="195" y="372" font-family="system-ui" letter-spacing="4" font-size="11" fill="#cdd3d8">SNAPMAKER U1</text><path d="M408 365H454" stroke="#ee8368" stroke-width="3"/>
  </svg>`;
}
