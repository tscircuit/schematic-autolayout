import { applyToPoint, rotate } from "transformation-matrix"
import type { Port } from "../types"

export const rotateBoxPorts = (
  ports: Port[],
  angle: 0 | 90 | 180 | 270,
): void => {
  if (angle === 0) return
  const mat = rotate(angle * (Math.PI / 180))
  for (const port of ports) {
    const rotated = applyToPoint(mat, { x: port.rx, y: port.ry })
    port.rx = rotated.x
    port.ry = rotated.y
  }
}
