import { getAxisAlignedBox, getRotatedSize } from "../core/bounds";
import { getInsertionPosition, type InsertionTarget } from "../core/placement";
import { computeTapePlacement, type ComputeTapePlacementReturn } from "../core/tape-placement";
import type { AxisAlignedBox, Vector3 } from "../core/types";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObjectType } from "../objects/scene-object.types";
import type { Placement, PlacementPointer } from "../store/interaction-store";

// Interaction state without a placement, set when it ends, is cancelled or another mode turns on
export const CLEARED_PLACEMENT = { placement: null, placementPointer: null };

export const MEASURING_TAPE_TYPE = "measuring-tape" satisfies SceneObjectType;

// What a click would do now in the placement in progress:
// - "object": insert an object of `type` with its box at `box` (any type but the measuring tape)
// - "tape-start": pick `point` as the start of the measuring tape
// - "tape": create the measuring tape described by `tape`, from `start`
export type PlacementResult =
	| { kind: "object"; box: AxisAlignedBox; target: InsertionTarget; type: SceneObjectType }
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
