import type { WayPoint, Spline } from '@/types/geometry';

export function getSpline(start: WayPoint, end: WayPoint): Spline {
  let startMx = start.magnitude * Math.cos(start.theta)
  let startMy = start.magnitude * Math.sin(start.theta)
  let endMx = end.magnitude * Math.cos(end.theta)
  let endMy = end.magnitude * Math.sin(end.theta)

  let ax = (
    2 * start.x
    - 2 * end.x
    + startMx
    + endMx
  )
  let bx = (
    -3 * start.x
    + 3 * end.x
    - 2 * startMx
    - endMx
  )
  let cx = startMx
  let dx = start.x

  let ay = (
    2 * start.y
    - 2 * end.y
    + startMy
    + endMy
  )
  let by = (
    -3 * start.y
    + 3 * end.y
    - 2 * startMy
    - endMy
  )
  let cy = startMy
  let dy = start.y

  return { ax, bx, cx, dx, ay, by, cy, dy }
}