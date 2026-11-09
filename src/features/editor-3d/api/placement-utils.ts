import { getAxisAlignedBox, getRotatedSize, translateBox } from "../core/bounds";
import { getInsertionPosition, type InsertionTarget } from "../core/placement";
import { computeTapePlacement, type ComputeTapePlacementReturn } from "../core/tape-placement";
import type { AxisAlignedBox, Vector3 } from "../core/types";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObjectType } from "../objects/scene-object.types";
import { getPreset, type Preset } from "../presets/preset-catalog";
import type { Placement, PlacementPointer } from "../store/interaction-store";
import { getObjectsBox } from "./utils";

// Interaction state without a placement, set when it ends, is cancelled or another mode turns on
export const CLEARED_PLACEMENT = { placement: null, placementPointer: null };

export const MEASURING_TAPE_TYPE = "measuring-tape" satisfies SceneObjectType;

export const PRESET_PLACEMENT_TYPE = "preset";

// What a click would do now in the placement in progress:
// - "object": insert an object of `type` with its box at `box` (any type but the measuring tape)
// - "preset": insert `preset` moved by `offset`, with its bounding box at `box`
// - "tape-start": pick `point` as the start of the measuring tape
// - "tape": create the measuring tape described by `tape`, from `start`
export type PlacementResult =
	| { kind: "object"; box: AxisAlignedBox; target: InsertionTarget; type: SceneObjectType }
	| { kind: "preset"; box: AxisAlignedBox; offset: Vector3; preset: Preset; target: InsertionTarget }
	| { kind: "tape-start"; point: Vector3 }
	| { kind: "tape"; start: Vector3; tape: ComputeTapePlacementReturn };

type GetPlacementResultParams = {
	placement: Placement | null;
	pointer: PlacementPointer | null;
};

// Result of a click in the placement in progress. `null` without a placement or without a pointer.
// NOTE: Both the commit and the preview use it, so the object is inserted exactly where the preview
//       shows it
export function getPlacementResult({
	placement,
	pointer,
}: GetPlacementResultParams): PlacementResult | null {
	if (placement === null || pointer === null) return null;

	if (placement.type === PRESET_PLACEMENT_TYPE) {
		return getPresetResult({ presetId: placement.presetId, target: pointer.target });
	}

	const { start, type, typedLength } = placement;

	if (type !== MEASURING_TAPE_TYPE) {
		return {
			kind: "object",
			box: getInsertionBox({ target: pointer.target, type }),
			target: pointer.target,
			type,
		};
	}

	if (start === null) return { kind: "tape-start", point: pointer.target.point };

	if (pointer.axis === null) return null;

	return {
		kind: "tape",
		start,
		tape: computeTapePlacement({
			axis: pointer.axis,
			pointer: pointer.target.point,
			start,
			typedLength,
		}),
	};
}

// --- UTILS ---

type GetPresetResultParams = {
	presetId: string;
	target: InsertionTarget;
};

// The whole preset is treated as one box, so it's placed like a single object and keeps its shape
function getPresetResult({ presetId, target }: GetPresetResultParams): PlacementResult | null {
	const preset = getPreset(presetId);

	if (preset === undefined) return null;

	const box = getObjectsBox(preset.objects);
	const position = getInsertionPosition({
		size: {
			x: box.max.x - box.min.x,
			y: box.max.y - box.min.y,
			z: box.max.z - box.min.z,
		},
		target,
	});
	const offset = {
		x: position.x - (box.min.x + box.max.x) / 2,
		y: position.y - (box.min.y + box.max.y) / 2,
		z: position.z - (box.min.z + box.max.z) / 2,
	};

	return { kind: "preset", box: translateBox(box, offset), offset, preset, target };
}

type GetInsertionBoxParams = {
	target: InsertionTarget;
	type: SceneObjectType;
};

// Box a new object of the type would take inserted at the target (see `objectCommands.addObject`)
function getInsertionBox({ target, type }: GetInsertionBoxParams): AxisAlignedBox {
	const definition = getObjectDefinition(type);
	const size = definition.getSize(definition.createProps());
	const rotation = definition.defaultRotation ?? { x: 0, y: 0, z: 0 };
	const position = getInsertionPosition({ size: getRotatedSize({ rotation, size }), target });

	return getAxisAlignedBox({ position, rotation, size });
}
