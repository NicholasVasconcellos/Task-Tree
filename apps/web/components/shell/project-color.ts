// Deterministic oklch hue per project id — rotates through 360 degrees
export function projectColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
  return `oklch(0.65 0.12 ${h})`;
}
