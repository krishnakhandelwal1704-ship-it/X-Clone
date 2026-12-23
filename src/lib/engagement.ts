export function clampCount(value: number): number {
  return value < 0 ? 0 : value;
}

export function nextToggleCount(current: number, active: boolean): number {
  return clampCount(active ? current - 1 : current + 1);
}
