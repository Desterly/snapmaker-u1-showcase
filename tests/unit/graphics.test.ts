import { expect, it } from 'vitest';
import { fixture } from '../fixtures/printer';
import { inspectPrinter } from '../../src/data/ironoxx';
import { studioDiagram } from '../../src/graphics/studio';
import { cutawayDiagram } from '../../src/graphics/cutaway';
it('renders both native vector views using physical mount and validated colors', () => {
  const model = inspectPrinter(fixture()).model!;
  expect(model.mounted).toBe(0); expect(model.selected).toBe(1);
  for (const render of [studioDiagram, cutawayDiagram]) {
    const svg = render(model); expect(svg).toContain('<svg'); expect(svg).toContain('#f19d74'); expect(svg).toContain('57° / 60°');
    expect(svg).not.toContain('http:'); expect(svg).not.toContain('<script');
  }
});
it('does not allow malicious provider colors or materials into SVG', () => {
  const h = fixture(); const slots = h.states['sensor.renamed_1_filaments'].attributes.slots as Record<string, unknown>[];
  slots[0].color = '#fff" onload="alert(1)'; slots[0].type = '<script>bad</script>';
  const model = inspectPrinter(h).model!;
  expect(model.heads[0].color).toBeNull();
  expect(studioDiagram(model)).not.toContain('<script>'); expect(cutawayDiagram(model)).not.toContain('onload=');
});

it('photo overlays tint only spool masks and escape image attributes',async()=>{
  const {studioPhotoOverlay}=await import('../../src/graphics/studio-photo');
  const model=inspectPrinter(fixture()).model!;
  const svg=studioPhotoOverlay(model,'/local/studio.png?x="bad"&y=1');
  expect(svg).toContain('feColorMatrix');expect(svg).toContain('studio-mask-0');
  expect(svg).toContain('x=&quot;bad&quot;&amp;y=1');expect(svg).not.toContain('x="bad"');
  expect(svg).toContain('T0 mounted');
});
