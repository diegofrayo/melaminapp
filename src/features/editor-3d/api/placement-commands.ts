import type { Vector3 } from "../core/types";
import type { SceneObjectType } from "../objects/scene-object.types";
import { useInteractionStore, type PlacementPointer } from "../store/interaction-store";
import { CLEARED_CORNER_MOVE } from "./corner-move-utils";
import { CLEARED_MEASURE_TOOL } from "./measure-utils";
import { objectCommands } from "./object-commands";
import {
	CLEARED_PLACEMENT,
	getPlacementResult,
	MEASURING_TAPE_TYPE,
	PRESET_PLACEMENT_TYPE,
} from "./placement-utils";
import { presetCommands } from "./preset-commands";

type StartPlacementOptions = {
	// Measuring tape only: its start (in millimeters), e.g. the point of a right click. Without it, the
	// first click picks it
	start?: Vector3;
};

// Placement mode: an add button (or the right-click menu, for a measuring tape) picks an object type, or
// the "Plantillas" modal picks a preset, and a click on the 3D view inserts it there (centered on the
// point, resting against the floor or the face it's on, see `getInsertionPosition`). A measuring tape
// takes two clicks: its start, then its end along a single axis (X, Y or Z). The mode ends after one
// insertion. Only `completePlacement` changes the scene (and records a change in the history)
export const placementCommands = {
	// NOTE: The mode is mutually exclusive with box selection, the moving mode and the "Medir" tool:
	//       starting it turns them off (and cancels the corner move or the measurement in progress)
	startPlacement(type: SceneObjectType, { start }: StartPlacementOptions = {}): void {
		useInteractionStore.setState({
			placement: {
				type,
				start: type === MEASURING_TAPE_TYPE ? (start ?? null) : null,
				typedLength: null,
			},
			...getOtherModesOffState(),
		});
	},

	startPresetPlacement(presetId: string): void {
		useInteractionStore.setState({
			placement: { type: PRESET_PLACEMENT_TYPE, presetId, start: null, typedLength: null },
			...getOtherModesOffState(),
		});
	},

	cancelPlacement(): void {
		useInteractionStore.setState(CLEARED_PLACEMENT);
	},

	// Where a click would insert the object now, `null` when there is nothing to click on
	setPlacementPointer(placementPointer: PlacementPointer | null): void {
		if (useInteractionStore.getState().placement === null) return;

		useInteractionStore.setState({ placementPointer });
	},

	// Measuring tape only, in millimeters. `null` to go back to the length to the pointer
	setPlacementTypedLength(typedLength: number | null): void {
		const { placement } = useInteractionStore.getState();

		if (placement === null) return;

		useInteractionStore.setState({ placement: { ...placement, typedLength } });
	},

	// A click on the 3D view: picks the start of a measuring tape, or completes the placement
	confirmPlacementPoint(): void {
		const { placement, placementPointer } = useInteractionStore.getState();
		const result = getPlacementResult({ placement, pointer: placementPointer });

		if (placement === null || result === null) return;

		if (result.kind === "tape-start") {
			useInteractionStore.setState({
				placement: { ...placement, start: result.point },
				placementPointer: null,
			});
			return;
		}

		placementCommands.completePlacement();
	},

	// Inserts the object or the preset of the placement in progress (one undo step, what's new gets
	// selected) and ends the mode. Does nothing without a pointer, before a measuring tape has its start or
	// when its length is 0
	completePlacement(): void {
		const { placement, placementPointer } = useInteractionStore.getState();
		const result = getPlacementResult({ placement, pointer: placementPointer });

		if (result === null || result.kind === "tape-start") return;

		if (result.kind === "object") {
			objectCommands.addObject(result.type, result.target);
		} else if (result.kind === "preset") {
			presetCommands.insertPreset({ offset: result.offset, preset: result.preset });
		} else {
			const { length, position, rotation } = result.tape;

			if (length === 0) return;

			objectCommands.addMeasuringTape({ length, position, rotation });
		}

		useInteractionStore.setState(CLEARED_PLACEMENT);
	},
};

// --- UTILS ---

type GetOtherModesOffStateReturn = Partial<ReturnType<typeof useInteractionStore.getState>>;

function getOtherModesOffState(): GetOtherModesOffStateReturn {
	return {
		placementPointer: null,
		isBoxSelectionActive: false,
		isMovingModeActive: false,
		selectionRectangle: null,
		isMeasureToolActive: false,
		...CLEARED_MEASURE_TOOL,
		...CLEARED_CORNER_MOVE,
	};
}
