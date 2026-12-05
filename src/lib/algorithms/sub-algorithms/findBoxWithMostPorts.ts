import { Box, Connection } from "../../types"

export const findBoxWithMostPorts = (
  boxes: Array<Box>,
  connections: Array<Connection> = [],
) => {
  let bestBox = boxes[0]
  let bestConnectedCount = -1

  for (const box of boxes) {
    const prefix = `${box.box_id}.`
    let connectedCount = 0
    for (const connection of connections) {
      if (
        connection.from.startsWith(prefix) ||
        connection.to.startsWith(prefix)
      ) {
        connectedCount += 1
      }
    }

    if (
      box.ports.length > bestBox.ports.length ||
      (box.ports.length === bestBox.ports.length &&
        connectedCount > bestConnectedCount)
    ) {
      bestBox = box
      bestConnectedCount = connectedCount
    }
  }

  return bestBox
}
