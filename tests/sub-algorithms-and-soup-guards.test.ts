import { describe, expect, test } from "bun:test"
import type { BoxWithAscendingIndex } from "../src/lib/algorithms/ascending-central-lr-bug-1"
import { addBoxesForNetsRewriteNetsToPlacedAliases } from "../src/lib/algorithms/sub-algorithms/addBoxesForNetsRewriteNetsToSpecificAliases"
import { centerSides } from "../src/lib/algorithms/sub-algorithms/centerSides"
import { removeAscendingBoxIndexGaps } from "../src/lib/algorithms/sub-algorithms/removeAscendingBoxIndexGaps"
import { slideBoxesConnectedToSameNet } from "../src/lib/algorithms/sub-algorithms/slideBoxesConnectedToSameNet"
import { convertSoupToScene } from "../src/lib/convert-soup-to-scene"
import { getCcwPosition } from "../src/lib/get-ccw-position"
import type { Scene } from "../src/lib/scene"

const makeBox = (
  box_id: string,
  ascending_box_index: number,
  side: "left" | "right" = "left",
): BoxWithAscendingIndex => ({
  box_id,
  x: 0,
  y: ascending_box_index,
  side,
  ascending_port_index: ascending_box_index,
  ascending_box_index,
  width: 1,
  ports: [
    { port_id: `${box_id}.1`, rx: -0.5, ry: 0 },
    { port_id: `${box_id}.2`, rx: 0.5, ry: 0 },
  ],
})

describe("removeAscendingBoxIndexGaps", () => {
  test("collapses consecutive empty index gaps without skipping shifted indices", () => {
    const boxes = [makeBox("R1", 0), makeBox("R2", 3)]
    const highest = removeAscendingBoxIndexGaps(3, boxes)

    expect(highest).toBe(1)
    expect(boxes.map((b) => b.ascending_box_index)).toEqual([0, 1])
  })
})

describe("centerSides", () => {
  test("does not corrupt coordinates to Infinity when a side has no finite ascending indices", () => {
    const box = makeBox("R1", Number.NaN, "left")
    box.y = 2
    centerSides([box], { box_id: "U1" })

    expect(Number.isFinite(box.y)).toBe(true)
    expect(box.y).toBe(2)
  })
})

describe("addBoxesForNetsRewriteNetsToPlacedAliases", () => {
  test("uses exact box_id prefix boundary so R1 hanging net does not rewrite R10 connection", () => {
    const r1 = makeBox("R1", 0, "left")
    const r2 = makeBox("R2", 0, "left")
    const r10 = makeBox("R10", 1, "left")

    const scene: Scene = {
      boxes: [r1, r2, r10],
      nets: [{ net_id: "GND", is_ground: true }],
      connections: [
        { from: "GND", to: "R10.1" },
        { from: "GND", to: "R1.1" },
      ],
    }
    const newConns = scene.connections.map((c) => ({ ...c }))
    const newBoxes = [r1, r2, r10]

    addBoxesForNetsRewriteNetsToPlacedAliases(
      newBoxes,
      scene,
      new Set(["GND"]),
      newConns,
    )

    // R10 is at index 1; its connection must NOT be rewritten to R1's index-0 net alias
    const r10Conn = newConns.find(
      (c) => c.from === "R10.1" || c.to === "R10.1",
    )!
    const r1Conn = newConns.find((c) => c.from === "R1.1" || c.to === "R1.1")!
    expect(r1Conn.from).toContain("GND_0_L")
    expect(r10Conn.from).not.toContain("GND_0_L")
  })

  test("handles empty box list without returning -Infinity", () => {
    const scene: Scene = { boxes: [], nets: [], connections: [] }
    const highest = addBoxesForNetsRewriteNetsToPlacedAliases(
      [],
      scene,
      new Set(),
      [],
    )
    expect(Number.isFinite(highest)).toBe(true)
  })
})

describe("slideBoxesConnectedToSameNet", () => {
  test("does not throw on missing net metadata and shifts by 1 even when both power and ground flags are set", () => {
    const a = makeBox("R1", 0, "left")
    const b = makeBox("R2", 1, "left")
    const sceneMissing: Scene = { boxes: [a, b], nets: [], connections: [] }
    const connMap = { "R1.1": "NET1", "R2.1": "NET1" }

    expect(() =>
      slideBoxesConnectedToSameNet(
        [a, b],
        connMap,
        new Set(["NET1"]),
        sceneMissing,
      ),
    ).not.toThrow()

    const sceneBoth: Scene = {
      boxes: [a, b],
      nets: [{ net_id: "NET1", is_ground: true, is_power: true }],
      connections: [],
    }
    slideBoxesConnectedToSameNet([a, b], connMap, new Set(["NET1"]), sceneBoth)
    expect(b.ascending_box_index).toBe(0)
    expect(b.y).toBe(0)
  })
})

describe("convertSoupToScene", () => {
  test("connects all ports on multi-port source traces and skips malformed traces", () => {
    const soup: any[] = [
      {
        type: "schematic_component",
        schematic_component_id: "sc1",
        center: { x: 0, y: 0 },
      },
      {
        type: "schematic_component",
        schematic_component_id: "sc2",
        center: { x: 2, y: 0 },
      },
      {
        type: "schematic_component",
        schematic_component_id: "sc3",
        center: { x: 4, y: 0 },
      },
      {
        type: "schematic_port",
        schematic_port_id: "sp1",
        source_port_id: "src1",
        schematic_component_id: "sc1",
        center: { x: 0.5, y: 0 },
      },
      {
        type: "schematic_port",
        schematic_port_id: "sp2",
        source_port_id: "src2",
        schematic_component_id: "sc2",
        center: { x: 1.5, y: 0 },
      },
      {
        type: "schematic_port",
        schematic_port_id: "sp3",
        source_port_id: "src3",
        schematic_component_id: "sc3",
        center: { x: 3.5, y: 0 },
      },
      {
        type: "source_trace",
        connected_source_port_ids: ["src1", "src2", "src3"],
      },
      {
        type: "source_trace",
      },
    ]

    const scene = convertSoupToScene(soup)
    expect(scene.connections).toEqual([
      { from: "sc1.sp1", to: "sc2.sp2" },
      { from: "sc2.sp2", to: "sc3.sp3" },
    ])
  })
})

describe("getCcwPosition", () => {
  test("does not mutate frozen options object", () => {
    const opts = Object.freeze({ left_side_size: 2, right_size_size: 2 })
    expect(() => getCcwPosition(0, opts)).not.toThrow()
    expect(getCcwPosition(0, opts)).toEqual({ x: -2.5, y: 0.5 })
  })
})
