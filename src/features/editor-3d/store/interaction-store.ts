import { create } from "zustand";

import type { MeasurementAxis } from "../core/measurement";
import type { SnapGuide } from "../core/object-snapping";
import type { InsertionTarget } from "../core/placement";
import type { Axis, Vector3 } from "../core/types";
import type { SceneObject, SceneObjectType } from "../objects/scene-object.types";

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

// Point under the pointer, snapped to the objects (see `findPointerTarget`), or without snapping:
// - "corner", "edge-midpoint" and "edge": magnetic snapping to an object
// - "face": the point of the face of an object under the pointer
// - "floor": the point of the floor under the pointer, on empty space
// - "plane": the point of the Medir tool's measuring plane under the pointer, over empty space
export type PointerTargetKind = "corner" | "edge-midpoint" | "edge" | "face" | "floor" | "plane";

export type PointerTarget = {
	kind: PointerTargetKind;
	// In millimeters
	point: Vector3;
};

// What the source corner of a corner move snaps to (or lands on, without snapping)
export type CornerMoveTargetKind = PointerTargetKind;

export type CornerMoveTarget = PointerTarget;

// Moving mode: the selection is moved so a corner of it (the source) lands on a target point, picked
// with a click on the corner and another one on the target
export type CornerMove = {
	objectIds: string[];
	// The moving objects as they were when the source corner was picked. Scene objects are immutable,
	// so a different reference in the scene means that one changed (and `sourceCorner` is stale)
	movingObjects: SceneObject[];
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

// "Medir" tool: a measurement in progress, from the first click until the guide line is created (or the
// measurement is cancelled)
export type Measurement = {
	// In millimeters
	start: Vector3;
	// Distance typed in the bottom toolbar (in millimeters), used instead of the one to the pointer.
	// `null` while nothing (or nothing valid) is typed
	typedDistance: number | null;
};

// Placement mode: an object type or a preset waiting for the point (or, for a measuring tape, the two
// points) where it's inserted, picked with clicks on the 3D view
export type Placement = ({ type: SceneObjectType } | { type: "preset"; presetId: string }) & {
	// Measuring tape only: its start (in millimeters), `null` until the first click
	start: Vector3 | null;
	// Measuring tape only: length typed in the bottom toolbar (in millimeters), used instead of the one to
	// the pointer. `null` while nothing (or nothing valid) is typed
	typedLength: number | null;
};

// Where the placement in progress would insert its object if the user clicked now
export type PlacementPointer = {
	// Measuring tape with a start only: the axis it goes along (`null` otherwise)
	axis: Axis | null;
	// In millimeters: the snapped point under the pointer and the surface it's on (always the floor's
	// normal for a measuring tape)
	target: InsertionTarget;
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

	// While active, clicks on the 3D view measure distances and create guide lines instead of selecting
	// or moving objects. It's mutually exclusive with box selection and the moving mode
	isMeasureToolActive: boolean;
	// In millimeters: snapped point under the pointer while the tool is active, `null` off the 3D view or
	// when the pointer ray misses the floor
	measurePointer: Vector3 | null;
	// Axis the measurement in progress goes along, decided from the raw cursor movement (not from the
	// snapped point). `null` before the first click, or to use the dominant axis of the pointer
	measureAxis: MeasurementAxis | null;
	measurement: Measurement | null;

	// While active, a click on the 3D view inserts its object or preset. It's mutually exclusive with box
	// selection, the moving mode and the "Medir" tool
	placement: Placement | null;
	// `null` while the pointer is off the 3D view or over nothing a click could pick (e.g. the sky)
	placementPointer: PlacementPointer | null;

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
	isMeasureToolActive: false,
	measurePointer: null,
	measureAxis: null,
	measurement: null,
	placement: null,
	placementPointer: null,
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
