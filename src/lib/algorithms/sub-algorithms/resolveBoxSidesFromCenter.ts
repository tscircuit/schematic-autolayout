import { Box, Connection } from "../../types"
import { BoxWithAscendingIndex } from "../ascending-central-lr-bug-1"

type BoxId = string

export function resolveBoxSidesFromCenter(
  boxes: BoxWithAscendingIndex[],
  context: {
    centerBox: Box
    connections: Connection[]
  },
) {
  const { centerBox, connections } = context
  const resolvedSides = new Map<BoxId, "left" | "right">()

  for (const box of boxes) {
    if (box.box_id === centerBox.box_id) continue

    const prefix = `${box.box_id}.`
    const connectedCenterPorts = centerBox.ports.filter((port) =>
      connections.some(
        (conn) =>
          (conn.from.startsWith(prefix) && conn.to === port.port_id) ||
          (conn.to.startsWith(prefix) && conn.from === port.port_id),
      ),
    )

    if (connectedCenterPorts.length === 0) {
      continue
    }

    let leftCount = 0
    let rightCount = 0
    for (const port of connectedCenterPorts) {
      if (port.rx > 0) {
        rightCount += 1
      } else if (port.rx < 0) {
        leftCount += 1
      }
    }

    const chosenSide = leftCount >= rightCount ? "left" : "right"
    box.side = chosenSide
    resolvedSides.set(box.box_id, chosenSide)
  }

  let progressed = true
  while (progressed) {
    progressed = false
    for (const box of boxes) {
      if (box.box_id === centerBox.box_id || resolvedSides.has(box.box_id)) {
        continue
      }
      const prefix = `${box.box_id}.`
      let leftNeighbors = 0
      let rightNeighbors = 0

      for (const conn of connections) {
        let neighborPortId: string | null = null
        if (conn.from.startsWith(prefix)) {
          neighborPortId = conn.to
        } else if (conn.to.startsWith(prefix)) {
          neighborPortId = conn.from
        }
        if (!neighborPortId) continue
        const neighborBoxId = neighborPortId.split(".")[0]
        const neighborSide = resolvedSides.get(neighborBoxId)
        if (neighborSide === "left") leftNeighbors += 1
        else if (neighborSide === "right") rightNeighbors += 1
      }

      if (leftNeighbors > 0 || rightNeighbors > 0) {
        const inheritedSide = rightNeighbors > leftNeighbors ? "right" : "left"
        box.side = inheritedSide
        resolvedSides.set(box.box_id, inheritedSide)
        progressed = true
      }
    }
  }

  for (const box of boxes) {
    if (box.box_id === centerBox.box_id) continue
    if (!resolvedSides.has(box.box_id)) {
      box.side = "left"
    }
  }
}
