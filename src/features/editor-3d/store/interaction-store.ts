import { create } from "zustand";

import type { SnapGuide } from "../core/object-snapping";
import type { InsertionTarget } from "../core/placement";
import type { Vector3 } from "../core/types";

// Rectangle in pixels, relative to the top left corner of the canvas
export type ScreenRectangle = {
	height: number;
	width: number;
	x: number;
	y: number;
};

// Menu opened with a right click on the 3D view, to insert an object where the click was
export type InsertMenu = {
	// Point of the click in the viewport (client coordinates), where the menu is shown
	screenPoint: { x: number; y: number };
	// `null` when the click wasn't on the floor nor on an object (e.g. on the sky)
	target: InsertionTarget | null;
};

// What the source corner of a corner move snaps to (or lands on, without snapping):
// - "corner", "edge-midpoint" and "edge": magnetic snapping to another object
// - "face": the point of the face of another object under the pointer
// - "floor": the point of the floor under the pointer, on empty space
export type CornerMoveTargetKind = "corner" | "edge-midpoint" | "edge" | "face" | "floor";

export type CornerMoveTarget = {
	kind: CornerMoveTargetKind;
	// In millimeters
	point: Vector3;
};

// Moving mode: the selection is moved so a corner of it (the source) lands on a target point, picked
// with a click on the corner and another one on the target
export type CornerMove = {
	objectIds: string[];
	// In millimeters
	sourceCorner: Vector3;
	// `null` while the pointer is not over a valid target
	target: CornerMoveTarget | null;
};

// Moving mode: selected object under the pointer, whose source corners are shown, and the corner of it
// (or of the box of the whole selection) near the pointer, which a click picks as the source of a
// corner move
export type HoveredSourceCorner = {
	// In millimeters. `null` when no corner is near the pointer
	corner: Vector3 | null;
	// `null` when the pointer is on empty space near a corner of the box of a group or a multi-selection
	objectId: string | null;
};

// Transient state of the interactions in progress. It's not part of the scene document,
// so it's never saved nor included in the undo history.
type InteractionState = {
	snapGuides: SnapGuide[];

	// While active, dragging on the 3D view draws a rectangle that selects the objects inside it
	isBoxSelectionActive: boolean;
	selectionRectangle: ScreenRectangle | null;

	// While active, dragging the selected objects moves them and the resize handles are hidden.
	// While inactive, dragging over an object orbits the camera, so exploring can't move anything.
	isMovingModeActive: boolean;

	// Corner move: the source corner under the pointer before the first click, and the move in
	// progress after it (see `CornerMove`)
	hoveredSourceCorner: HoveredSourceCorner | null;
	cornerMove: CornerMove | null;

	// Object whose name is being edited in the objects list
	renamingObjectId: string | null;

	insertMenu: InsertMenu | null;
};

export const useInteractionStore = create<InteractionState>()(() => ({
	snapGuides: [],
	isBoxSelectionActive: false,
	selectionRectangle: null,
	isMovingModeActive: false,
	hoveredSourceCorner: null,
	cornerMove: null,
	renamingObjectId: null,
	insertMenu: null,
}));

export function setSnapGuides(snapGuides: SnapGuide[]): void {
	useInteractionStore.setState({ snapGuides });
}

export function clearSnapGuides(): void {
	useInteractionStore.setState({ snapGuides: [] });
}

export function setSelectionRectangle(selectionRectangle: ScreenRectangle | null): void {
	useInteractionStore.setState({ selectionRectangle });
}

export function setRenamingObjectId(renamingObjectId: string | null): void {
	useInteractionStore.setState({ renamingObjectId });
}

export function setInsertMenu(insertMenu: InsertMenu | null): void {
	useInteractionStore.setState({ insertMenu });
}
