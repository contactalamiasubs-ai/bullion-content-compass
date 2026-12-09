/** Keeps only the fields whose value differs from the loaded row, so a form opened earlier never writes back stale values (e.g. source-updated prices). */
export function changedFields(patch: Record<string, unknown>, loaded: Record<string, unknown>) {
  const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null) || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  return Object.fromEntries(Object.entries(patch).filter(([key, value]) => !same(value, loaded[key])));
}
