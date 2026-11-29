import { Scene } from "../scene"
import { Box, Port } from "../types"
import { rotateBoxPorts } from "./rotate-box-ports"

type ConnectedTarget = {
  x: number
  y: number
}

type CandidatePort = Port & {
  connected_ports: ConnectedTarget[]
}

const ROTATION_ANGLES = [0, 90, 180, 270] as const

// Examine the direction that each box's port is being pulled in
export const autoRotateTwoPortBoxes = (scene: Scene) => {
  const boxes = [...scene.boxes].sort((a, b) => a.y - b.y)
  const boxById: Record<string, Box> = {}
  for (const existingBox of boxes) {
    boxById[existingBox.box_id] = existingBox
  }

  for (const box of boxes) {
    if (box.ports.length !== 2) continue

    const candidatePorts: CandidatePort[] = []
    for (const port of box.ports) {
      const connectedTargets: ConnectedTarget[] = []
      for (const conn of scene.connections) {
        if (conn.from !== port.port_id && conn.to !== port.port_id) continue
        const targetPortId = conn.from === port.port_id ? conn.to : conn.from
        const dotIndex = targetPortId.indexOf(".")
        const targetBoxId =
          dotIndex >= 0 ? targetPortId.slice(0, dotIndex) : targetPortId
        const targetBox = boxById[targetBoxId]
        if (!targetBox) continue

        for (const targetPort of targetBox.ports) {
          if (targetPort.port_id === targetPortId) {
            connectedTargets.push({
              x: targetBox.x + targetPort.rx,
              y: targetBox.y + targetPort.ry,
            })
          }
        }
      }

      if (connectedTargets.length > 0) {
        candidatePorts.push({
          ...port,
          connected_ports: connectedTargets,
        })
      }
    }

    if (candidatePorts.length === 0) continue

    let bestRotation: 0 | 90 | 180 | 270 = 0
    let bestOffsetSumDeg = Number.POSITIVE_INFINITY

    for (const rotation of ROTATION_ANGLES) {
      const rotatedPorts: CandidatePort[] = []
      for (const cp of candidatePorts) {
        rotatedPorts.push({
          ...cp,
          connected_ports: cp.connected_ports,
        })
      }
      rotateBoxPorts(rotatedPorts, rotation)

      let offsetSumDeg = 0
      for (const port of rotatedPorts) {
        const naturalMag = Math.hypot(port.rx, port.ry)
        if (naturalMag === 0) continue
        const naturalX = port.rx / naturalMag
        const naturalY = port.ry / naturalMag

        for (const connectedPort of port.connected_ports) {
          const pullDx = connectedPort.x - (box.x + port.rx)
          const pullDy = connectedPort.y - (box.y + port.ry)
          const pullMag = Math.hypot(pullDx, pullDy)
          if (pullMag === 0) continue

          const pullX = pullDx / pullMag
          const pullY = pullDy / pullMag
          const dot = pullX * naturalX + pullY * naturalY
          const det = pullX * naturalY - pullY * naturalX
          const angleDeg = Math.atan2(det, dot) * (180 / Math.PI)
          offsetSumDeg += Math.abs(angleDeg)
        }
      }

      if (offsetSumDeg < bestOffsetSumDeg - 1e-9) {
        bestOffsetSumDeg = offsetSumDeg
        bestRotation = rotation
      }
    }

    rotateBoxPorts(box.ports, bestRotation)
  }

  return scene
}
