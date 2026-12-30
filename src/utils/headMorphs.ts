export const layerMorphs = (
  base: number[],
  names: Record<string, number>,
  additions: Record<string, number>
): number[] => {
  const layered = [...base];
  Object.entries(additions).forEach(([name, amount]) => {
    const index = names[name];
    if (index !== undefined) layered[index] = Math.min(1, base[index] + amount);
  });
  return layered;
};
