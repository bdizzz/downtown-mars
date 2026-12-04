import { describe, expect, it } from "vitest";
import { roomDef, roomDefs } from "../src/sim/rooms";
import { buildTiles } from "../src/view/buildCatalog";
import { allDiagrams, hasChoices, layoutDiagram, pickLabel, shapeKey, sizeRows } from "../src/view/sizeLayouts";

// Sizes & layouts (#610): the rows and mini diagrams the web's tool bar and Godot's draw.

const tileOf = (id: string) => buildTiles(roomDefs.filter((d) => d.buildable)).find((t) => t.members.some((m) => m.id === id))!;

describe("sizes & layouts", () => {
  it("lists the plaza's sizes smallest first, the full plaza both ways round", () => {
    const rows = sizeRows(tileOf("plaza").members);
    expect(rows.map((r) => r.room.id)).toEqual(["tiny_plaza", "small_plaza", "plaza"]);
    expect(rows.map((r) => r.shapes)).toEqual([[[1, 1]], [[2, 1]], [[4, 1], [2, 2]]]);
  });

  it("shows only for rooms with something to choose", () => {
    expect(hasChoices(tileOf("plaza").members)).toBe(true);
    expect(hasChoices(tileOf("farm").members)).toBe(true); // one size, two layouts
    expect(hasChoices(tileOf("clinic").members)).toBe(false);
  });

  it("labels the pick with the size only when there are several", () => {
    expect(pickLabel(tileOf("plaza"), roomDef("plaza"), [2, 2])).toBe("Plaza · 2×2");
    expect(pickLabel(tileOf("farm"), roomDef("farm"), [4, 1])).toBe("4×1");
  });

  it("fills in the footprint's slots: w × d, from the inner ring", () => {
    for (const [w, d] of [[1, 1], [2, 1], [4, 1], [2, 2]] as [number, number][]) {
      const diagram = layoutDiagram([w, d]);
      expect(diagram.cells.filter((c) => c.on)).toHaveLength(w * d);
      for (const c of diagram.cells) {
        for (let i = 0; i < c.pts.length; i += 2) {
          expect(c.pts[i]).toBeGreaterThanOrEqual(0);
          expect(c.pts[i]).toBeLessThanOrEqual(diagram.width);
          expect(c.pts[i + 1]).toBeGreaterThanOrEqual(0);
          expect(c.pts[i + 1]).toBeLessThanOrEqual(diagram.height);
        }
      }
    }
    // 2×2 reaches the second ring; 4×1 stays on the first.
    const ringOf = (shape: [number, number]) => layoutDiagram(shape).cells.map((c, i) => (c.on ? Math.floor(i / 6) : -1)).filter((r) => r >= 0);
    expect(new Set(ringOf([2, 2]))).toEqual(new Set([0, 1]));
    expect(new Set(ringOf([4, 1]))).toEqual(new Set([0]));
  });

  it("has a diagram for every shape a buildable room takes", () => {
    const buildable = roomDefs.filter((d) => d.buildable && d.size !== "surface");
    const all = allDiagrams(buildable);
    for (const r of buildable) for (const s of sizeRows([r])[0]!.shapes) expect(all[shapeKey(s)], `${r.id} ${shapeKey(s)}`).toBeDefined();
    expect(all["2x2"]).toBeDefined();
  });
});
