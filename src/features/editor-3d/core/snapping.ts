// Snap step used while dragging objects or their resize handles, in millimeters
export const DRAG_SNAP_STEP_MM = 10;

export function snapToStep(value: number, step: number): number {
	return Math.round(value / step) * step;
}
