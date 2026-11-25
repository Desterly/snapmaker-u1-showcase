/*! Cutaway SVG adapted from Reaper2507, Copyright (c) 2026 Reaper2507 & Contributors. MIT; see LICENSES/Reaper2507-MIT.txt. Only the unique visualization is included. */
import type { PrinterModel } from '../types';
import { safeColor, toolForeground, temperatures } from './format';
export function cutawayDiagram(data: PrinterModel): string {
  const heads = data.heads.map((head,index) => ({
    index, tool:"T" + index, state:head.position,
    color:safeColor(head.color), knownColor:head.color, loaded:head.inHead, selected:head.selected,
  }));
  const active = heads.findIndex(head => head.state === "active");
  const d = {heads,active:active < 0 ? null : active};
  const mounts = [[80,198,-17],[116,263,-15],[555,192,17],[536,264,15]];
  const feeds = [
    'M79 159C79 91 103 49 169 48C227 47 240 70 270 94V119',
    'M112 228C115 134 112 70 184 64C233 60 283 70 321 98V119',
    'M552 153C550 76 525 48 475 47C430 45 401 71 372 98V119',
    'M538 227C536 136 540 73 486 62C464 57 440 78 423 99V119'
  ];
  const spools = d.heads.map(head => {
    const [x,y,angle] = mounts[head.index];
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <ellipse cx="-8" rx="27" ry="38" fill="#202429" stroke="#737b80" stroke-width="1.6"/>
      <path d="M-8 -38H9A27 38 0 0 1 9 38H-8A27 38 0 0 0 -8 -38Z" fill="${head.color}" stroke="#757578" stroke-width="1"/>
      <ellipse cx="8" rx="27" ry="38" fill="url(#u1-reel)" stroke="#909699" stroke-width="1.7"/>
      <ellipse cx="8" rx="20" ry="29" fill="${head.color}" stroke="#202125" stroke-width="1.7"/>
      <ellipse cx="8" rx="16" ry="24" fill="none" stroke="#e7e5dd" opacity=".32"/>
      <ellipse cx="8" rx="12" ry="18" fill="none" stroke="#17181b" opacity=".50"/>
      <ellipse cx="8" rx="8" ry="12" fill="#363c42" stroke="#9ca0a1" stroke-width="1.5"/>
      <ellipse cx="8" rx="3.8" ry="6" fill="#16191e"/>
    </g>`;
  }).join('');
  const routes = d.heads.map(head => {
    const path = feeds[head.index];
    return `<path d="${path}" stroke="#0d1015" stroke-width="6"/><path d="${path}" stroke="#9e9b97" stroke-opacity=".65" stroke-width="3.4"/><path d="${path}" stroke="${head.color}" stroke-width="2.2" ${head.loaded ? '' : 'stroke-dasharray="3 5"'} />`;
  }).join('');
  const docks = d.heads.map(head => {
    const x = 270 + head.index * 51;
    const parked = head.state === 'parked';
    const active = head.state === 'active';
    return `<g transform="translate(${x} 119)">
      <rect x="-16" y="-6" width="32" height="36" rx="6" fill="#22272c" stroke="${active?'#ff6347':'#788188'}" stroke-width="1.5" ${parked ? '' : 'stroke-dasharray="3 2"'} />
      ${parked ? `<path d="M-11 2H11V20L6 25H-6L-11 20Z" fill="url(#u1-dark-metal)" stroke="#a0a7aa"/><circle cy="10" r="5" fill="${head.color}" stroke="#9d9d9f" stroke-width="1"/><path d="M-3 26H3L0 32Z" fill="#bfa077"/>` : ''}
      ${head.knownColor || head.selected ? `<rect x="-12" y="-24" width="24" height="16" rx="3" fill="${head.knownColor || '#182532'}" stroke="${head.selected ? '#76bcf0' : '#a5a0a0'}" stroke-width="${head.selected ? 1.4 : .6}"/>` : ''}
      <text y="-11" fill="${head.knownColor ? toolForeground(head.knownColor) : '#e2dedb'}" text-anchor="middle" font-size="13" font-weight="700">${head.tool}</text>
      ${head.selected ? '<text y="-29" fill="#a6d7ff" text-anchor="middle" font-size="12" font-weight="650" style="paint-order:stroke;stroke:#171b20;stroke-width:3px">Selected</text>' : ''}
    </g>`;
  }).join('');
  const head = d.active === null ? null : d.heads[d.active];
  const carriage = head ? `<path d="M${270+head.index*51} 152V174Q${270+head.index*51} 181 ${270+head.index*51-8} 181H309Q297 181 297 197" fill="none" stroke="${head.color}" stroke-width="2.5" stroke-dasharray="5 3"/>
    <g transform="translate(297 206)">
      <rect x="-20" y="-18" width="40" height="45" rx="7" fill="#262e36" stroke="#ff6347" stroke-width="2"/>
      <circle cy="-4" r="9" fill="${head.color}" stroke="#b3b7b9" stroke-width="1.3"/>
      <path d="M-4 28H4L0 37Z" fill="#d1a06e"/>
    </g>` : '';
  return `<svg viewBox="0 0 640 372" role="img" aria-label="Snapmaker U1 cutaway with live tools and bed temperature">
    <defs>
  <linearGradient id="u1-aluminium" x2="0.82" y2="1">
    <stop stop-color="#a2a8ad"/><stop offset=".24" stop-color="#60676d"/>
    <stop offset=".62" stop-color="#3b4248"/><stop offset="1" stop-color="#73787b"/>
  </linearGradient>
  <linearGradient id="u1-dark-metal" x2=".8" y2="1">
    <stop stop-color="#3a4147"/><stop offset=".56" stop-color="#242a30"/><stop offset="1" stop-color="#161b21"/>
  </linearGradient>
  <linearGradient id="u1-bay" x2="0" y2="1">
    <stop stop-color="#0f1319"/><stop offset="1" stop-color="#252934"/>
  </linearGradient>
  <linearGradient id="u1-bed" x2=".75" y2="1">
    <stop stop-color="#77705e"/><stop offset=".47" stop-color="#494536"/><stop offset="1" stop-color="#35322a"/>
  </linearGradient>
  <linearGradient id="u1-door" x2=".8" y2="1">
    <stop stop-color="#6e8ba0" stop-opacity=".10"/><stop offset=".62" stop-color="#7792a9" stop-opacity="0"/>
    <stop offset="1" stop-color="#8398a8" stop-opacity=".10"/>
  </linearGradient>
  <linearGradient id="u1-glass" x2=".7" y2="1">
    <stop stop-color="#1f3543"/><stop offset="1" stop-color="#101c25"/>
  </linearGradient>
  <linearGradient id="u1-reel" x2=".9" y2="1">
    <stop stop-color="#8b9196"/><stop offset=".36" stop-color="#3d444b"/><stop offset="1" stop-color="#22262d"/>
  </linearGradient>
  <radialGradient id="u1-glow">
    <stop stop-color="#b75b39" stop-opacity=".23"/><stop offset="1" stop-color="#b75b39" stop-opacity="0"/>
  </radialGradient>
  <pattern id="u1-dot" width="16" height="16" patternUnits="userSpaceOnUse">
    <circle cx="1" cy="1" r="1" fill="#b8a99e" opacity=".22"/>
  </pattern>
  <pattern id="u1-bed-grain" width="4" height="4" patternUnits="userSpaceOnUse">
    <circle cx="1" cy="1" r=".55" fill="#f9e4b7" opacity=".23"/>
  </pattern>
  <clipPath id="u1-plate"><path d="M184 284H419L479 236H254Z"/></clipPath>
</defs>
<rect x="7" y="4" width="626" height="364" rx="16" fill="#161516"/>
<ellipse cx="321" cy="222" rx="277" ry="155" fill="url(#u1-glow)"/>
<rect x="7" y="4" width="626" height="364" rx="16" fill="url(#u1-dot)" opacity=".52"/>
<ellipse cx="320" cy="335" rx="240" ry="19" fill="#0b0b0c" opacity=".61"/>
<path d="M158 119L231 75H491L423 119V317H158Z" fill="#16191f" stroke="#2a2d31" stroke-width="2"/>
<path d="M176 131L235 87H486V269L416 321H176Z" fill="url(#u1-bay)"/>
<path d="M243 100H475V263H243Z" fill="#252a31" stroke="#4b4d50" stroke-width="2"/>
<rect x="259" y="111" width="209" height="126" rx="8" fill="#171a1e"/>
<path d="M264 228V164M470 228V164" stroke="#5d6267" stroke-width="4"/>
<g opacity=".45" fill="none" stroke="#656c71" stroke-width="2">
  <circle cx="362" cy="207" r="20"/><circle cx="362" cy="207" r="14"/>
  <path d="M345 207H379M362 190V224"/>
</g>
<path d="M239 148H487M238 155H485" stroke="#111419" stroke-width="8"/>
<path d="M239 145H487" stroke="#9aa2a6" stroke-width="2"/>
<path d="M187 205L249 168H482" fill="none" stroke="#20242b" stroke-width="14" stroke-linejoin="round"/>
<path d="M188 201L248 165H482" fill="none" stroke="#7a8084" stroke-width="2" stroke-linejoin="round"/>
<path d="M190 289H418L481 241V249L420 300H190Z" fill="#23231f" stroke="#121416" stroke-width="2"/>
<path d="M184 284H419L479 236H254Z" fill="url(#u1-bed)" stroke="#ab9d78" stroke-width="2"/>
<g clip-path="url(#u1-plate)" stroke="#c8b98f" stroke-opacity=".22">
  <path d="M219 290L291 232M261 290L333 232M304 290L376 232M347 290L419 232M390 290L462 232M191 275H456M208 263H465M229 250H480"/>
  <rect x="177" y="232" width="310" height="57" fill="url(#u1-bed-grain)" stroke="none"/>
</g>
<text x="394" y="254" text-anchor="middle" dominant-baseline="middle" fill="#e3dccb" fill-opacity=".9" font-size="13" font-weight="500" style="font-variant-numeric:tabular-nums;paint-order:stroke;stroke:#35322a;stroke-width:2;stroke-linejoin:round" aria-label="Bed temperature, actual and target">${temperatures(data.bed)}</text>
<path d="M159 119L230 75H491L421 119Z M182 115H417L472 81H236Z" fill="url(#u1-dark-metal)" fill-rule="evenodd" stroke="#72787b" stroke-width="1.5"/>
<path d="M423 119L491 75V268L423 320Z M435 126L482 92V262L435 299Z" fill="url(#u1-aluminium)" fill-rule="evenodd" stroke="#565e65" stroke-width="1.4"/>
<path d="M435 126L482 92V262L435 299Z" fill="url(#u1-door)" stroke="#7c8e99" stroke-opacity=".23"/>
<path d="M154 119H426V321H154Z M171 135H409V301H171Z" fill="url(#u1-aluminium)" fill-rule="evenodd" stroke="#8d9293" stroke-width="1.3"/>
<path d="M171 135H409V301H171Z" fill="url(#u1-door)" stroke="#798691" stroke-opacity=".35" stroke-width="1.5"/>
<path d="M180 144V293M398 144V293" stroke="#b4c6d2" opacity=".17" stroke-width="2"/>
<path d="M390 206V233" stroke="#939ba1" stroke-width="6" stroke-linecap="round"/>
<path d="M155 306H424V326L414 333H164L155 326Z" fill="url(#u1-dark-metal)" stroke="#77797b" stroke-width="1.4"/>
<path d="M424 309L491 264V274L423 324Z" fill="#282d33" stroke="#596269" stroke-width="1.3"/>
<path d="M355 306H405L408 317H356Z" fill="url(#u1-glass)" stroke="#70818d" stroke-width="1.2"/>
<path d="M362 311H374M378 311H386" stroke="#e4795f" stroke-width="2" stroke-linecap="round"/>
<path d="M183 333V338H201V333M387 333V338H404V333" fill="none" stroke="#080b10" stroke-width="4"/>
<text x="176" y="322" font-size="9" font-weight="600" letter-spacing="2" fill="#d0cbc7">SNAPMAKER</text>
    <g fill="none" stroke-linecap="round">${routes}</g>${spools}${docks}${carriage}
  </svg>`;
}
