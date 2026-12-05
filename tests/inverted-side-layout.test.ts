import { expect, test } from "bun:test"
import { ascendingCentralLrBug1 } from "../src/lib/algorithms/ascending-central-lr-bug-1"
import { scene } from "../src/lib/scene"

test("lays out R1.right -> R2.left and R2.right -> R3.left from left to right without inverted sides", () => {
  const inputScene = scene()
    .addLrBox("R1", { x: 0, y: 0 })
    .addLrBox("R2", { x: 0, y: 0 })
    .addLrBox("R3", { x: 0, y: 0 })
    .connect("R1.right", "R2.left")
    .connect("R2.right", "R3.left")
    .build()

  const laidOut = ascendingCentralLrBug1(inputScene)
  const r1 = laidOut.boxes.find((box) => box.box_id === "R1")!
  const r2 = laidOut.boxes.find((box) => box.box_id === "R2")!
  const r3 = laidOut.boxes.find((box) => box.box_id === "R3")!

  expect(r1.x).toBeLessThan(r2.x)
  expect(r2.x).toBe(0)
  expect(r3.x).toBeGreaterThan(r2.x)

  const r1Right = r1.ports.find((port) => port.port_id === "R1.right")!
  const r3Left = r3.ports.find((port) => port.port_id === "R3.left")!
  expect(r1Right.rx).toBeGreaterThan(0)
  expect(r3Left.rx).toBeLessThan(0)
})

test("propagates side assignment across multi-hop chains instead of defaulting indirect boxes to left", () => {
  const inputScene = scene()
    .addLrBox("R1", { x: 0, y: 0 })
    .addLrBox("R2", { x: 0, y: 0 })
    .addLrBox("R3", { x: 0, y: 0 })
    .addLrBox("R4", { x: 0, y: 0 })
    .connect("R1.right", "R2.left")
    .connect("R2.right", "R3.left")
    .connect("R3.right", "R4.left")
    .build()

  const laidOut = ascendingCentralLrBug1(inputScene)
  const r1 = laidOut.boxes.find((box) => box.box_id === "R1")!
  const r2 = laidOut.boxes.find((box) => box.box_id === "R2")!
  const r3 = laidOut.boxes.find((box) => box.box_id === "R3")!
  const r4 = laidOut.boxes.find((box) => box.box_id === "R4")!

  expect(r1.x).toBeLessThan(r2.x)
  expect(r3.x).toBeGreaterThan(r2.x)
  expect(r4.x).toBeGreaterThan(r2.x)
})
