/**
 * Loom's mark: seven squares stepping from orange at the back to pink at the front, as the app's icon stacks them
 * (Icon.icon in the app's repository, on its 1024-point canvas, y down). Drawn flat here.
 */
export interface Square {
  points: string;
  fill: string;
}

/** Back (orange) to front (pink), the order they're painted in. */
export const squares: readonly Square[] = [
  { points: "740.6,185.9 926.7,359.1 759.5,399.6 584.6,246.1", fill: "#F7941D" },
  { points: "687.9,275.2 845.2,497.4 667.7,525.7 519.3,327.3", fill: "#F57B30" },
  { points: "624.6,342.5 753.2,601.3 568.5,615.9 447.0,384.0", fill: "#F36342" },
  { points: "557.6,390.2 656.1,678.9 467.1,679.7 374.2,420.8", fill: "#F24A54" },
  { points: "490.8,421.9 557.8,734.9 367.1,722.3 304.1,441.9", fill: "#F03167" },
  { points: "426.6,440.7 460.6,773.0 270.7,747.7 238.9,450.8", fill: "#EE197A" },
  { points: "366.5,449.2 366.5,796.0 179.8,759.2 179.8,450.4", fill: "#EC008C" },
];

/** The squares' bounds on the canvas: x, y, width, height. */
export const markBounds = { x: 179.8, y: 185.9, width: 746.9, height: 610.1 } as const;

export const markViewBox = `${markBounds.x} ${markBounds.y} ${markBounds.width} ${markBounds.height}`;
