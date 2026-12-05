import { PlaygroundScene } from "../components/PlaygroundScene"
import { ascendingCentralLrBug1 } from "../lib/algorithms/ascending-central-lr-bug-1"
import { scene } from "../lib/scene"

export const invertedSideRepro = () => {
  return (
    <PlaygroundScene
      scene={ascendingCentralLrBug1(
        scene()
          .addLrBox("R1", { x: 0, y: 0 })
          .addLrBox("R2", { x: 0, y: 0 })
          .addLrBox("R3", { x: 0, y: 0 })
          .connect("R1.right", "R2.left")
          .connect("R2.right", "R3.left")
          .build(),
      )}
    />
  )
}

export default {
  title: "InvertedSideRepro",
  component: invertedSideRepro,
}
