export const getCcwPosition = (
  index: number,
  opts: {
    left_side_size: number
    right_size_size: number
    centered_around?: { x: number; y: number }
    pitch?: number
    space_between_sides?: number
  },
) => {
  const {
    left_side_size,
    right_size_size,
    centered_around = { x: 0, y: 0 },
    pitch = 1,
    space_between_sides = 5,
  } = opts

  const height = (Math.max(left_side_size, right_size_size) - 1) * pitch

  if (index < left_side_size) {
    return {
      x: centered_around.x - space_between_sides / 2,
      y: centered_around.y + height / 2 - index * pitch,
    }
  } else {
    const rindex = index - left_side_size

    return {
      x: centered_around.x + space_between_sides / 2,
      y: centered_around.y - height / 2 + rindex * pitch,
    }
  }
}
