export const panels = ['description', 'code', 'console'];
export const edges = ['left', 'right', 'top', 'bottom'];
export const defaults = {
  order: panels,
  edge: 'left',
  axis: 'y',
  outer: 40,
  inner: 65,
  collapsed: false,
};
export const layoutKey = 'cf.workspace.v1';

export function restore(raw) {
  try {
    const v = JSON.parse(raw);
    if (
      Array.isArray(v.order) &&
      v.order.length === 3 &&
      panels.every((id) => v.order.includes(id)) &&
      edges.includes(v.edge) &&
      ['x', 'y'].includes(v.axis) &&
      typeof v.collapsed === 'boolean' &&
      [v.outer, v.inner].every((n) => Number.isFinite(n) && n >= 25 && n <= 75)
    )
      return v;
  } catch {
    /* fall back to a usable layout */
  }
  return defaults;
}

export const direction = (edge) => (['left', 'right'].includes(edge) ? 'x' : 'y');
const leading = (edge) => ['left', 'top'].includes(edge);

// Removing a leaf leaves a single split. Split the drop target again.
export function dock(layout, source, target, edge) {
  if (source === target) return layout;
  const [solo, a] = layout.order;
  const other = panels.find((id) => id !== source && id !== target);
  const side =
    source === solo
      ? (layout.axis === 'x' ? ['left', 'right'] : ['top', 'bottom'])[Number(other !== a)]
      : other === solo
        ? layout.edge
        : edges[edges.indexOf(layout.edge) ^ 1];
  return {
    order: [other, ...(leading(edge) ? [source, target] : [target, source])],
    edge: side,
    axis: direction(edge),
    outer: source === solo ? 50 : layout.outer,
    inner: 50,
    collapsed: false,
  };
}

export function geometry(layout, max) {
  const boxes = {},
    handles = [];
  const full = { x: 0, y: 0, w: 100, h: 100 };
  function split(rect, axis, key, ratio) {
    const size = axis === 'x' ? 'w' : 'h';
    const length = (rect[size] * ratio) / 100;
    const middle = rect[axis] + length;
    handles.push({ axis, key, rect, box: { ...rect, [axis]: middle, [size]: 0 } });
    return [
      { ...rect, [size]: length },
      { ...rect, [axis]: middle, [size]: rect[size] - length },
    ];
  }
  const [solo, a, b] = layout.order;
  if (max) boxes[max] = full;
  else if (layout.collapsed && solo === 'console') {
    [boxes[a], boxes[b]] = split(full, layout.axis, 'inner', layout.inner);
  } else {
    const pair = split(full, direction(layout.edge), 'outer', layout.outer);
    if (!leading(layout.edge)) pair.reverse();
    boxes[solo] = pair[0];
    if (layout.collapsed) boxes[a === 'console' ? b : a] = pair[1];
    else [boxes[a], boxes[b]] = split(pair[1], layout.axis, 'inner', layout.inner);
  }
  return { boxes, handles };
}
