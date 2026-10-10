import { create } from "zustand";

import type { SnapGuide } from "../core/object-snapping";

// Transient state of the interactions in progress. It's not part of the scene document,
// so it's never saved nor included in the undo history.
type InteractionState = {
	snapGuides: SnapGuide[];
};

export const useInteractionStore = create<InteractionState>()(() => ({
	snapGuides: [],
}));

export function setSnapGuides(snapGuides: SnapGuide[]): void {
	useInteractionStore.setState({ snapGuides });
}

export function clearSnapGuides(): void {
	useInteractionStore.setState({ snapGuides: [] });
}
