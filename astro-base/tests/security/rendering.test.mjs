import assert from 'node:assert/strict';
import { test } from 'node:test';
import katex from 'katex';
import { createMermaidRenderer } from 'mermaid-isomorphic';

test('KaTeX ignores inherited trust permissions', () => {
  const options = Object.assign(Object.create({ trust: true }), {
    throwOnError: false,
  });
  const html = katex.renderToString(
    '\\href{https://untrusted.invalid}{click}',
    options
  );
  assert.match(html, /katex/);
  assert.doesNotMatch(html, /<a\b/);
});

test('Mermaid renders diagrams and math labels through the build renderer', async () => {
  const results = await createMermaidRenderer()([
    'flowchart LR\nA[Start] --> B[Done]',
    'flowchart LR\nA["$$x^2 + y^2$$"] --> B[Done]',
  ]);
  for (const result of results) {
    assert.equal(result.status, 'fulfilled', JSON.stringify(result));
    assert.match(result.value.svg, /<svg\b/);
  }
  assert.match(results[1].value.svg, /katex/);
});
