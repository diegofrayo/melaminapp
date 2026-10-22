import type { Vector3 } from "../core/types";
import { useEditorStore } from "../store/editor-store";
import {
	useInteractionStore,
	type CornerMoveTarget,
	type HoveredSourceCorner,
} from "../store/interaction-store";
import { CLEARED_CORNER_MOVE } from "./corner-move-utils";
import { objectsCommands } from "./objects-commands";
import { editorQueries } from "./queries";
import { excludeGuideIds } from "./utils";

type StartCornerMoveParams = {
	// In millimeters
	sourceCorner: Vector3;
};

// Moving mode: click a corner of the selection, then click a target to move the selection so that
// corner lands on it. Only `completeCornerMove` changes the scene (and records a change in the history)
export const cornerMoveCommands = {
	setHoveredSourceCorner(hoveredSourceCorner: HoveredSourceCorner | null): void {
		useInteractionStore.setState({ hoveredSourceCorner });
	},

	// Starts moving the current selection (without its guides, which can't be moved) from the given corner
	startCornerMove({ sourceCorner }: StartCornerMoveParams): void {
		const objectIds = excludeGuideIds(useEditorStore.getState().selectedObjectIds);

		if (objectIds.length === 0) return;

		useInteractionStore.setState({
			cornerMove: { objectIds, sourceCorner, target: null },
			hoveredSourceCorner: null,
		});
	},

	setCornerMoveTarget(target: CornerMoveTarget | null): void {
		const { cornerMove } = useInteractionStore.getState();

		if (cornerMove === null) return;

		useInteractionStore.setState({ cornerMove: { ...cornerMove, target } });
	},

	// See `isCornerMoveRightPress` in the interaction store
	setIsCornerMoveRightPress(isCornerMoveRightPress: boolean): void {
		if (useInteractionStore.getState().isCornerMoveRightPress === isCornerMoveRightPress) return;

		useInteractionStore.setState({ isCornerMoveRightPress });
	},

	cancelCornerMove(): void {
		useInteractionStore.setState(CLEARED_CORNER_MOVE);
	},

	// Moves the objects by the offset of the corner move (see `getCornerMoveOffset`) as a single undo
	// step. Does nothing while there is no target.
	completeCornerMove(): void {
		const cornerMove = editorQueries.getCornerMove();
		const offset = editorQueries.getCornerMoveOffset();

		if (cornerMove === null || offset === null) return;

		objectsCommands.translateObjects(cornerMove.objectIds, offset);
		useInteractionStore.setState(CLEARED_CORNER_MOVE);
	},
};
