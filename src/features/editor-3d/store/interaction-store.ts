import { create } from "zustand";

import type { SnapGuide } from "../core/object-snapping";

// Rectangle in pixels, relative to the top left corner of the canvas
export type ScreenRectangle = {
	height: number;
	width: number;
	x: number;
	y: number;
};

// Transient state of the interactions in progress. It's not part of the scene document,
// so it's never saved nor included in the undo history.
type InteractionState = {
	snapGuides: SnapGuide[];

	// While active, dragging on the 3D view draws a rectangle that selects the objects inside it
	isBoxSelectionActive: boolean;
	selectionRectangle: ScreenRectangle | null;

	// Object whose name is being edited in the objects list
	renamingObjectId: string | null;
};

export const useInteractionStore = create<InteractionState>()(() => ({
	snapGuides: [],
	isBoxSelectionActive: false,
	selectionRectangle: null,
	renamingObjectId: null,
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
