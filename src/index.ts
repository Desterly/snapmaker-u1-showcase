import { DiagnosticCard } from './components/diagnostics';
import { VERSION, FULL_CARD, SECTION_CARD } from './config';
import { ShowcaseCard, CutawayCard } from './cards/showcase-card';
import { ShowcaseEditor } from './editor';
import { LayoutCard } from './cards/layout-card';
import { cameraFrameBoot } from './camera/frame';
import { NativeCamera } from './camera/native-camera';
import { OfficialCard } from './composition';
import { ShowcaseStrategy, StrategyEditor } from './strategy';

function define(tag: string, constructor: CustomElementConstructor): void {
  if (!customElements.get(tag)) customElements.define(tag, constructor);
}
if (new URL(import.meta.url).hash === '#showcase-native-camera') {
  const options = document.getElementById('showcase-camera-options')?.textContent;
  if (options) cameraFrameBoot(JSON.parse(options));
} else {
  define('snapmaker-u1-showcase-diagnostics', DiagnosticCard);
  define('snapmaker-u1-showcase-studio', ShowcaseCard);
  define('snapmaker-u1-showcase-cutaway', CutawayCard);
  define('snapmaker-u1-showcase-editor', ShowcaseEditor);
  define('snapmaker-u1-showcase-official', OfficialCard);
  define('snapmaker-u1-showcase-native-camera', NativeCamera);
  define('snapmaker-u1-showcase-layout', LayoutCard);
  define('snapmaker-u1-showcase-strategy-editor', StrategyEditor);
  define('ll-strategy-dashboard-snapmaker-u1-showcase', ShowcaseStrategy);
  window.customStrategies ??= [];
  if (!window.customStrategies.some(s => s.type === 'snapmaker-u1-showcase' && s.strategyType === 'dashboard')) window.customStrategies.push({ type: 'snapmaker-u1-showcase', strategyType: 'dashboard', name: 'Snapmaker U1 Showcase', description: 'Live Studio or Cutaway with official printer controls. Full, Minimal and Maintenance layouts.' });
  window.customCards ??= [];
  for (const [type, name] of [['snapmaker-u1-showcase-studio', 'Studio'], ['snapmaker-u1-showcase-cutaway', 'Cutaway']]) {
    if (!window.customCards.some(c => c.type === type)) window.customCards.push({ type, name: `Snapmaker U1 Showcase · ${name}`, description: 'Live tools, materials, positions and official printer controls.', preview: true });
  }
  if (!window.customCards.some(c => c.type === 'snapmaker-u1-showcase-diagnostics')) window.customCards.push({ type: 'snapmaker-u1-showcase-diagnostics', name: 'Snapmaker U1 Showcase · Diagnostics', description: 'Provider, printer and resource diagnostics.', preview: true });
  // Cross-resource notification only; never import or replace an official constructor.
  for (const tag of [FULL_CARD, SECTION_CARD]) void customElements.whenDefined(tag).then(() => window.dispatchEvent(new Event('showcase-provider-ready')));
  console.info(`Snapmaker U1 Showcase ${VERSION}`);

}
