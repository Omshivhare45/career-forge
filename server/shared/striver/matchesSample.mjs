// These exercises allow solutions in any order. Keep the sequence inside
// a partition, chessboard, or transformation path intact.
const unordered = new Set([
  'a2z-37', 'a2z-23', 'a2z-876', 'a2z-878', 'a2z-864', 'a2z-865', 'a2z-868',
  'a2z-866', 'a2z-875', 'a2z-871', 'a2z-870', 'a2z-142', 'a2z-121', 'a2z-510'
]);
const combinations = new Set(['a2z-27', 'a2z-28', 'a2z-878', 'a2z-864', 'a2z-865', 'a2z-868', 'a2z-866', 'a2z-142']);

function canonical(text, id) {
  const value = JSON.parse(text);
  if (!Array.isArray(value) || !(unordered.has(id) || combinations.has(id))) return JSON.stringify(value);
  const rows = value.map(row => JSON.stringify(combinations.has(id) && Array.isArray(row) ? row.sort() : row));
  return JSON.stringify(rows.sort());
}

export function matchesSample(actual, expected, id, input) {
  if (id === 'a2z-78') {
    try {
      const value = JSON.parse(actual);
      return Number.isFinite(value) && Math.abs(value - Number(expected)) <= 1e-6;
    } catch { return false; }
  }
  if (id === 'a2z-65' && input) {
    try {
      const matrix = JSON.parse(input);
      const point = JSON.parse(actual);
      if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isInteger)) return false;
      const [i,j] = point;
      const value = matrix[i]?.[j];
      return value !== undefined && [[i-1,j],[i+1,j],[i,j-1],[i,j+1]].every(
        ([r,c]) => value > (matrix[r]?.[c] ?? -Infinity)
      );
    } catch { return false; }
  }
  if (id === 'a2z-75' && input) {
    try {
      const values = JSON.parse(input);
      const index = JSON.parse(actual);
      return Number.isInteger(index) && index >= 0 && index < values.length &&
        values[index] > (values[index-1] ?? -Infinity) &&
        values[index] > (values[index+1] ?? -Infinity);
    } catch { return false; }
  }
  if (id === 'a2z-502' && input) {
    try {
      const [size, edges] = input.split('\n').map(JSON.parse);
      const order = JSON.parse(actual);
      if (!Array.isArray(order) || order.length !== size || new Set(order).size !== size ||
          !order.every(v => Number.isInteger(v) && v >= 0 && v < size)) return false;
      const position = new Map(order.map((v,i) => [v,i]));
      return edges.every(([u,v]) => position.get(u) < position.get(v));
    } catch { return false; }
  }
  const normalize = text => text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').replace(/\n+$/, '');
  try {
    return canonical(actual, id) === canonical(expected, id);
  } catch {
    return normalize(actual) === normalize(expected);
  }
}


export function comparisonFor(id) {
  if (id === 'a2z-65') return 'strict grid peak';
  if (id === 'a2z-78') return 'absolute tolerance 1e-6';
  if (id === 'a2z-75') return 'strict peak index';
  if (id === 'a2z-502') return 'topological ordering';
  if (combinations.has(id)) return 'unordered combinations';
  return unordered.has(id) ? 'unordered outer array' : 'JSON ordered or text';
}
