import { getAxisMapping, getUnionBox } from "../core/bounds";
import type { Axis, AxisAlignedBox, Vector3 } from "../core/types";
import { getObjectBox, getObjectDefinition } from "../objects/registry";
import type { SceneGroup, SceneObject } from "../objects/scene-object.types";
import type { TelescopicRailObject } from "../objects/telescopic-rail/telescopic-rail.types";
import type { WoodSheetObject } from "../objects/wood-sheet/wood-sheet.types";
import type { DoorOpeningDirection, SceneAction } from "./scene-action.types";

// How an object or a group moves in the viewer when its action runs. Everything is in millimeters and
// degrees, in the frame of its parent: the object's own frame for a sheet, the world for a group.
// The closed state is no motion at all; the open state turns it by `rotation` around `pivot`, then moves
// it by `translation`.
export type ActionMotion = {
	markerPosition: Vector3;
	pivot: Vector3;
	rotation: Vector3;
	translation: Vector3;
};

export type ActionMotionKind = "door" | "drawer";

export function hasTelescopicRail(objects: SceneObject[]): boolean {
	return getTelescopicRail(objects) !== undefined;
}

// The door of a single wood sheet, in its own frame: the front is its local +z face
export function getWoodSheetActionMotion(object: WoodSheetObject): ActionMotion | null {
	if (object.props.action === null) return null;

	const size = getObjectDefinition(object.type).getSize(object.props);
	const half = { x: size.x / 2, y: size.y / 2, z: size.z / 2 };

	return getDoorMotion({
		box: { min: { x: -half.x, y: -half.y, z: -half.z }, max: half },
		direction: object.props.action.direction,
	});
}

type GetGroupActionMotionParams = {
	group: SceneGroup;
	// Every object of the group, hidden or not
	objects: SceneObject[];
};

// The motion of a group with an active action, in the world frame. `null` when it has no action, the
// action is inactive or every object is hidden. Its box only counts the visible objects.
// NOTE: A group door's front is the world +z face, the side that faces the initial camera
export function getGroupActionMotion({
	group,
	objects,
}: GetGroupActionMotionParams): ActionMotion | null {
	const { action } = group;
	const visibleObjects = objects.filter((object) => !object.isHidden);

	if (action === null || visibleObjects.length === 0 || !isSceneActionActive({ action, objects })) {
		return null;
	}

	const box = getUnionBox(visibleObjects.map(getObjectBox));

	if (action.type === "open-door") return getDoorMotion({ box, direction: action.direction });

	const rail = getTelescopicRail(objects);

	return rail === undefined ? null : getDrawerMotion({ box, rail });
}

export function getActionMotionKind(action: SceneAction): ActionMotionKind {
	return action.type === "open-door" ? "door" : "drawer";
}

// --- UTILS ---

// The first telescopic rail of the objects: the one a drawer slides along
function getTelescopicRail(objects: SceneObject[]): TelescopicRailObject | undefined {
	return objects.find((object): object is TelescopicRailObject => object.type === "telescopic-rail");
}

type IsSceneActionActiveParams = {
	action: SceneAction;
	// Every object of the group, hidden or not
	objects: SceneObject[];
};

// A drawer only works when its group has a telescopic rail; a door always works
function isSceneActionActive({ action, objects }: IsSceneActionActiveParams): boolean {
	return action.type === "open-door" || hasTelescopicRail(objects);
}

type GetDoorMotionParams = {
	box: AxisAlignedBox;
	direction: DoorOpeningDirection;
};

// The door turns 90° around the front edge of the hinge side, so it swings out toward its front (+z)
function getDoorMotion({ box, direction }: GetDoorMotionParams): ActionMotion {
	const center = getBoxCenter(box);
	const front = box.max.z;
	const hinges: Record<DoorOpeningDirection, Pick<ActionMotion, "pivot" | "rotation">> = {
		left: { pivot: { x: box.min.x, y: center.y, z: front }, rotation: { x: 0, y: -90, z: 0 } },
		right: { pivot: { x: box.max.x, y: center.y, z: front }, rotation: { x: 0, y: 90, z: 0 } },
		top: { pivot: { x: center.x, y: box.max.y, z: front }, rotation: { x: -90, y: 0, z: 0 } },
		bottom: { pivot: { x: center.x, y: box.min.y, z: front }, rotation: { x: 90, y: 0, z: 0 } },
	};

	return {
		...hinges[direction],
		markerPosition: { ...center, z: front },
		translation: ZERO_VECTOR,
	};
}

type GetDrawerMotionParams = {
	box: AxisAlignedBox;
	rail: TelescopicRailObject;
};

// The drawer slides along the world axis of the rail's length (its local x), toward the positive side,
// the one that faces the initial camera, by the rail's width
function getDrawerMotion({ box, rail }: GetDrawerMotionParams): ActionMotion {
	const mapping = getAxisMapping(rail.rotation);
	const axis = AXES.find((worldAxis) => mapping[worldAxis] === "x") ?? "z";
	const center = getBoxCenter(box);

	return {
		markerPosition: { ...center, [axis]: box.max[axis] },
		pivot: center,
		rotation: ZERO_VECTOR,
		translation: { ...ZERO_VECTOR, [axis]: rail.props.width },
	};
}

function getBoxCenter({ min, max }: AxisAlignedBox): Vector3 {
	return { x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2 };
}

// --- CONSTANTS ---

const AXES: Axis[] = ["x", "y", "z"];

const ZERO_VECTOR: Vector3 = { x: 0, y: 0, z: 0 };
