import test from 'node:test';
import assert from 'node:assert/strict';
import {
  defaults,
  restore,
  dock,
  panels,
  edges,
  geometry,
} from '../src/features/dsa/workspaceLayout.js';
import { babbarIds } from '../src/features/dsa/babbarPractice.js';
import sheet from '../../server/shared/striver/striverA2z.json' with { type: 'json' };

test('Babbar practice links resolve to distinct existing problems', () => {
  assert.equal(new Set(babbarIds).size, babbarIds.length);
  assert(babbarIds.every((id) => sheet.problems.some((p) => p.id === id)));
});
test('invalid workspace preferences recover the default split', () => {
  for (const raw of [
    '{',
    null,
    ...[
      { order: ['code', 'code', 'description'] },
      { axis: 'z' },
      { inner: 0 },
      { outer: 95 },
      { collapsed: 1 },
    ].map((v) => JSON.stringify({ ...defaults, ...v })),
  ])
    assert.deepEqual(restore(raw), defaults);
  assert.deepEqual(geometry(defaults).boxes.code, { x: 40, y: 0, w: 60, h: 65 });
});
test('all dock targets retain a full workspace across collapse, maximize and restore', () => {
  for (const source of panels)
    for (const target of panels)
      for (const edge of edges) {
        if (source === target) continue;
        const layout = dock(defaults, source, target, edge);
        assert.deepEqual(restore(JSON.stringify(layout)), layout);
        const { boxes } = geometry(layout);
        const axis = ['left', 'right'].includes(edge) ? 'x' : 'y';
        assert.equal(boxes[source][axis] < boxes[target][axis], ['left', 'top'].includes(edge));
        for (const collapsed of [true, false]) {
          const rects = Object.values(geometry({ ...layout, collapsed }).boxes);
          assert.equal(rects.length, collapsed ? 2 : 3);
          assert.equal(
            rects.reduce((n, b) => n + b.w * b.h, 0),
            10000,
          );
        }
        assert.deepEqual(geometry(layout, source).boxes[source], { x: 0, y: 0, w: 100, h: 100 });
      }
});
