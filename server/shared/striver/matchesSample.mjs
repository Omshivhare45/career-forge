export function matchesSample(actual, expected) {
  const normalize = text => text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').replace(/\n+$/, '');
  try {
    return JSON.stringify(JSON.parse(actual)) === JSON.stringify(JSON.parse(expected));
  } catch {
    return normalize(actual) === normalize(expected);
  }
}

