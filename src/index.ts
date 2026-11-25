import { DiagnosticCard } from './components/diagnostics';
import { VERSION, FULL_CARD, SECTION_CARD } from './config';

function define(tag: string, constructor: CustomElementConstructor): void {
  if (!customElements.get(tag)) customElements.define(tag, constructor);
}
define('snapmaker-u1-showcase-diagnostics', DiagnosticCard);
window.customCards ??= [];
if (!window.customCards.some(c => c.type === 'snapmaker-u1-showcase-diagnostics')) window.customCards.push({ type: 'snapmaker-u1-showcase-diagnostics', name: 'Snapmaker U1 Showcase · Diagnostics', description: 'Provider, printer and resource diagnostics.', preview: true });
// Cross-resource notification only; never import or replace an official constructor.
for (const tag of [FULL_CARD, SECTION_CARD]) void customElements.whenDefined(tag).then(() => window.dispatchEvent(new Event('showcase-provider-ready')));
console.info(`Snapmaker U1 Showcase ${VERSION}`);
