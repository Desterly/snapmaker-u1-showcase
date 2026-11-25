import { DiagnosticCard } from './components/diagnostics';
import { VERSION, FULL_CARD, SECTION_CARD } from './config';
import { ShowcaseCard, CutawayCard } from './cards/showcase-card';
import { ShowcaseEditor } from './editor';
import { OfficialCard } from './composition';

function define(tag: string, constructor: CustomElementConstructor): void {
  if (!customElements.get(tag)) customElements.define(tag, constructor);
}
define('snapmaker-u1-showcase-diagnostics', DiagnosticCard);
define('snapmaker-u1-showcase-studio', ShowcaseCard);
define('snapmaker-u1-showcase-cutaway', CutawayCard);
define('snapmaker-u1-showcase-editor', ShowcaseEditor);
define('snapmaker-u1-showcase-official', OfficialCard);
window.customCards ??= [];
for (const [type, name] of [['snapmaker-u1-showcase-studio', 'Studio'], ['snapmaker-u1-showcase-cutaway', 'Cutaway']]) {
  if (!window.customCards.some(c => c.type === type)) window.customCards.push({ type, name: `Snapmaker U1 Showcase · ${name}`, description: 'Live tools, materials, positions and official printer controls.', preview: true });
}
if (!window.customCards.some(c => c.type === 'snapmaker-u1-showcase-diagnostics')) window.customCards.push({ type: 'snapmaker-u1-showcase-diagnostics', name: 'Snapmaker U1 Showcase · Diagnostics', description: 'Provider, printer and resource diagnostics.', preview: true });
// Cross-resource notification only; never import or replace an official constructor.
for (const tag of [FULL_CARD, SECTION_CARD]) void customElements.whenDefined(tag).then(() => window.dispatchEvent(new Event('showcase-provider-ready')));
console.info(`Snapmaker U1 Showcase ${VERSION}`);
