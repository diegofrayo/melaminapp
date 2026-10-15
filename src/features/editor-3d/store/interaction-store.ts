import { create } from "zustand";

import type { SnapGuide } from "../core/object-snapping";
import type { InsertionTarget } from "../core/placement";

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

	// Object whose name is being edited in the objects list
	renamingObjectId: string | null;

	insertMenu: InsertMenu | null;
};

export const useInteractionStore = create<InteractionState>()(() => ({
	snapGuides: [],
	isBoxSelectionActive: false,
	selectionRectangle: null,
	isMovingModeActive: false,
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
