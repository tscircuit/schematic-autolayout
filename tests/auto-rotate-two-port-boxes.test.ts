import { expect, test } from "bun:test"
import { autoRotateTwoPortBoxes } from "../src/lib/algorithms/auto-rotate-two-port-boxes"
import { scene } from "../src/lib/scene"

test("autoRotateTwoPortBoxes preserves 0-degree aligned boxes and rotates perpendicular two-port boxes without NaN", () => {
  const alignedScene = scene()
    .addLrBox("R1", { x: 0, y: 0 })
    .addLrBox("R2", { x: 2, y: 0 })
    .connect("R1.right", "R2.left")
    .build()

  autoRotateTwoPortBoxes(alignedScene)
  const r1 = alignedScene.boxes.find((b) => b.box_id === "R1")
  const r2 = alignedScene.boxes.find((b) => b.box_id === "R2")
  expect(r1?.ports[0]?.rx).toBeCloseTo(-0.3, 6)
  expect(r1?.ports[0]?.ry).toBeCloseTo(0, 6)
  expect(r1?.ports[1]?.rx).toBeCloseTo(0.3, 6)
  expect(r1?.ports[1]?.ry).toBeCloseTo(0, 6)
  expect(r2?.ports[0]?.rx).toBeCloseTo(-0.3, 6)
  expect(r2?.ports[0]?.ry).toBeCloseTo(0, 6)

  const verticalBetweenHorizontal = scene()
    .addLrBox("L1", { x: -2, y: 0 })
    .addTbBox("T1", { x: 0, y: 0 })
    .addLrBox("L2", { x: 2, y: 0 })
    .connect("L1.right", "T1.top")
    .connect("T1.bottom", "L2.left")
    .build()

  autoRotateTwoPortBoxes(verticalBetweenHorizontal)
  const t1 = verticalBetweenHorizontal.boxes.find((b) => b.box_id === "T1")
  expect(t1?.ports[0]?.rx).toBeCloseTo(-0.3, 6)
  expect(t1?.ports[0]?.ry).toBeCloseTo(0, 6)
  expect(t1?.ports[1]?.rx).toBeCloseTo(0.3, 6)
  expect(t1?.ports[1]?.ry).toBeCloseTo(0, 6)

  const coincidentScene = scene()
    .addLrBox("C1", { x: 0, y: 0 })
    .addLrBox("C2", { x: 0.6, y: 0 })
    .connect("C1.right", "C2.left")
    .build()

  autoRotateTwoPortBoxes(coincidentScene)
  for (const box of coincidentScene.boxes) {
    for (const port of box.ports) {
      expect(Number.isFinite(port.rx)).toBe(true)
      expect(Number.isFinite(port.ry)).toBe(true)
    }
  }
})
