/**
 * A waypoint represents a specific point in 2D space (x, y) that will be used
 * to generate a spline segment. The theta and magnitude are used in a cartesian
 * vector (cos(theta) * magnitude, sin(theta) * magnitude) to determine the 
 * direction and sharpness of the spline segment at that point.
 */
export interface WayPoint {
  id: string;
  name: string;
  /** Coordinates and tangent magnitude are stored in centimeters. */
  x: number;
  y: number;
  theta: number;
  magnitude: number;
}

/**
 * An action point represents a specific python function to be executed at a
 * given t-value along the entire splan.
 */
export interface ActionPoint {
  id: string;
  name: string;
  t: number;
  action: string;
}

/**
 * A constant is used to define path following values to use (ex. max speed)
 */
export interface SplanConstant {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  default: number;
  unit?: string;
}

/**
 * A splan represents a collection of waypoints and action points that will be 
 * turned into connected spline segments.
 */
export interface Splan {
  id: string;
  name: string;
  pathPoints: WayPoint[];
  actionPoints: ActionPoint[];
  constants: SplanConstant[];
}

/**
 * A spline represents a cubic polynomial that is generated from 2 waypoints. 
 * The coefficients are used to evaluate the spline at a given t-value along the
 * segment.
 */
export interface Spline {
  ax: number
  bx: number
  cx: number
  dx: number
  ay: number
  by: number
  cy: number
  dy: number
}