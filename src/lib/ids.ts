export function nextId(prefix: string, existingIds: string[]) {
  const highest = existingIds.reduce((max, id) => {
    const [, value] = id.split("-");
    const numeric = Number(value);
    return Number.isFinite(numeric) && numeric > max ? numeric : max;
  }, 1000);

  return `${prefix}-${highest + 1}`;
}
