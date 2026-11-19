export type MindMapPoint = {
  x: number;
  y: number;
};

export function buildMindMapCurve(start: MindMapPoint, end: MindMapPoint, direction: "horizontal" | "vertical"): string {
  if (direction === "vertical") {
    const bend = Math.max(20, Math.abs(end.y - start.y) / 2);
    return `M ${start.x} ${start.y} C ${start.x} ${start.y + bend}, ${end.x} ${end.y - bend}, ${end.x} ${end.y}`;
  }

  const bend = Math.max(28, Math.abs(end.x - start.x) / 2);
  return `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
}
