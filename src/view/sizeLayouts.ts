import type { RoomDef } from "../sim/rooms";
import { shapesFor, type BuildTile } from "./buildCatalog";

// "Sizes & layouts" (#610): every size a room comes in (a family's members) and every way it can be
// laid out (4×1 along the shaft, or 2×2 two rings deep), as rows of little diagrams to pick from.
// Shared by the web's tool bar and Godot's (through the bridge's palette), so both draw the same.

export type Shape = [number, number];

/** A shape as the player reads it: "4×1" (wide × deep). */
export const shapeText = ([w, d]: Shape) => `${w}×${d}`;

/** A shape as a key (the bridge's diagrams are keyed by it): "4x1". */
export const shapeKey = ([w, d]: Shape) => `${w}x${d}`;

/** What each way round means, for a tip. */
export function shapeHint([w, d]: Shape): string {
  if (d === 1) return w === 1 ? "one slot" : `${w} slots along the ring`;
  return `${w} slots wide, ${d} rings deep`;
}

/** One row of the popover: a size (a member of the family), its layouts left to right. */
export interface SizeRow {
  room: RoomDef;
  shapes: Shape[];
}

/** The rows for a room's tile, smallest first (the tile's own order); a room with no family is one row. */
export function sizeRows(members: readonly RoomDef[]): SizeRow[] {
  return members.map((room) => ({ room, shapes: shapesFor(room) }));
}

/** Is there anything to choose: more than one size, or more than one layout? Surface buildings have no layouts. */
export function hasChoices(members: readonly RoomDef[]): boolean {
  return members.length > 1 || members.some((m) => shapesFor(m).length > 1);
}

/** The pick shown on the button: "Plaza · 2×2" (the size's name only when there are several). */
export function pickLabel(tile: Pick<BuildTile, "members">, def: RoomDef, shape: Shape): string {
  const name = tile.members.length > 1 ? def.name : "";
  if (def.size === "surface") return name;
  return name ? `${name} · ${shapeText(shape)}` : shapeText(shape);
}

/**
 * A mini diagram of a footprint on a floor, the same for every room: a wedge of the floor seen from
 * above, the shaft along its bottom edge, three rings of slots stacked outwards, and the room's slots
 * filled in, centred on the inner ring. Schematic: every slot drawn the same size (rings are equal
 * area, so near enough), not the hole's real angles.
 */
export interface LayoutDiagram {
  /** Its box, from 0,0. */
  width: number;
  height: number;
  /** The shaft's edge along the bottom: a polyline, flat x,y pairs. */
  shaft: number[];
  /** Every slot in the wedge, a closed polygon of flat x,y pairs; `on` for the room's. */
  cells: { pts: number[]; on: boolean }[];
}

const COLS = 6;
const RINGS = 3;
const R0 = 60;
const DEPTH = 10;
const PAD = 1.5;
/** Each slot's angle: about as long along the middle ring as it is deep. */
const CELL = DEPTH / (R0 + (DEPTH * RINGS) / 2);
const ARC_STEPS = 3;

const r1 = (v: number) => Math.round(v * 10) / 10;

export function layoutDiagram(shape: Shape): LayoutDiagram {
  const [w, d] = shape;
  const half = (COLS * CELL) / 2;
  // Centre of the circle, before moving the box to 0,0.
  const at = (r: number, a: number): [number, number] => [r * Math.sin(a), -r * Math.cos(a)];
  const arc = (r: number, a0: number, a1: number) => Array.from({ length: ARC_STEPS + 1 }, (_, i) => at(r, a0 + ((a1 - a0) * i) / ARC_STEPS));
  const rOut = R0 + DEPTH * RINGS;
  const minX = -rOut * Math.sin(half) - PAD;
  const minY = -rOut - PAD;
  const maxY = -(R0 - 3) * Math.cos(half) + PAD;
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => [r1(x - minX), r1(y - minY)]);
  const first = Math.floor((COLS - w) / 2);
  const cells: LayoutDiagram["cells"] = [];
  for (let ring = 0; ring < RINGS; ring++) {
    for (let c = 0; c < COLS; c++) {
      const a0 = -half + c * CELL;
      const a1 = a0 + CELL;
      const ri = R0 + ring * DEPTH;
      const pts = [...arc(ri, a0, a1), ...arc(ri + DEPTH, a1, a0)];
      cells.push({ pts: flat(pts), on: ring < d && c >= first && c < first + w });
    }
  }
  return {
    width: r1(-2 * minX),
    height: r1(maxY - minY),
    shaft: flat(Array.from({ length: 9 }, (_, i) => at(R0 - 3, -half + (2 * half * i) / 8))),
    cells,
  };
}

/** Every layout any buildable room has, keyed by shapeKey: what the bridge sends Godot once. */
export function allDiagrams(rooms: readonly RoomDef[]): Record<string, LayoutDiagram> {
  const out: Record<string, LayoutDiagram> = {};
  for (const r of rooms) if (r.size !== "surface") for (const s of shapesFor(r)) out[shapeKey(s)] ??= layoutDiagram(s);
  return out;
}
