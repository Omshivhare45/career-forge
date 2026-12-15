// These exercises allow solutions in any order. Keep the sequence inside
// a partition, chessboard, or transformation path intact.
const unordered = new Set([
  'a2z-23', 'a2z-876', 'a2z-878', 'a2z-864', 'a2z-865', 'a2z-868',
  'a2z-866', 'a2z-875', 'a2z-871', 'a2z-870', 'a2z-142', 'a2z-121', 'a2z-510'
]);
const combinations = new Set(['a2z-27', 'a2z-28', 'a2z-878', 'a2z-864', 'a2z-865', 'a2z-868', 'a2z-866', 'a2z-142']);

function canonical(text, id) {
  const value = JSON.parse(text);
  if (!Array.isArray(value) || !(unordered.has(id) || combinations.has(id))) return JSON.stringify(value);
  const rows = value.map(row => JSON.stringify(combinations.has(id) && Array.isArray(row) ? row.sort() : row));
  return JSON.stringify(rows.sort());
}

export function matchesSample(actual, expected, id) {
  const normalize = text => text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').replace(/\n+$/, '');
  try {
    return canonical(actual, id) === canonical(expected, id);
  } catch {
    return normalize(actual) === normalize(expected);
  }
}

