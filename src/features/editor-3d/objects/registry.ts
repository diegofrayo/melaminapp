import { getAxisAlignedBox, getAxisMapping, getUnionBox } from "../core/bounds";
import type { Axis, AxisAlignedBox } from "../core/types";
import groovedBoardDefinition from "./grooved-board/grooved-board.definition";
import guideLineDefinition from "./guide-line/guide-line.definition";
import measuringTapeDefinition from "./measuring-tape/measuring-tape.definition";
import type { ObjectDefinition } from "./object-definition.types";
import type { SceneObject, SceneObjectType } from "./scene-object.types";
import shapeDefinition from "./shape/shape.definition";
import telescopicRailDefinition from "./telescopic-rail/telescopic-rail.definition";
import textDefinition from "./text/text.definition";
import woodSheetDefinition from "./wood-sheet/wood-sheet.definition";

const WORLD_AXES = ["x", "y", "z"] as const;

type ObjectRegistry = {
	[TType in SceneObjectType]: ObjectDefinition<Extract<SceneObject, { type: TType }>>;
};

// NOTE: Register every new object type here
const objectRegistry: ObjectRegistry = {
	"wood-sheet": woodSheetDefinition,
	"grooved-board": groovedBoardDefinition,
	"measuring-tape": measuringTapeDefinition,
	"telescopic-rail": telescopicRailDefinition,
	shape: shapeDefinition,
	text: textDefinition,
	"guide-line": guideLineDefinition,
};

export function getObjectDefinition(type: SceneObjectType): ObjectDefinition<SceneObject> {
	// NOTE: TypeScript can't correlate the union with its matching definition. The `ObjectRegistry`
	//       type already guarantees they match, so this cast is safe
	return objectRegistry[type] as unknown as ObjectDefinition<SceneObject>;
}

export function getObjectDefinitions(): ObjectDefinition<SceneObject>[] {
	return (Object.keys(objectRegistry) as SceneObjectType[]).map(getObjectDefinition);
}

// Definitions of the object types the user can add (add buttons, insert menu). Guides are created only
// by their tool (see `ObjectDefinition.isGuide`)
export function getCreatableObjectDefinitions(): ObjectDefinition<SceneObject>[] {
	return getObjectDefinitions().filter((definition) => definition.isGuide !== true);
}

export function isGuideObject(object: SceneObject): boolean {
	return getObjectDefinition(object.type).isGuide === true;
}

export function getObjectBox(object: SceneObject): AxisAlignedBox {
	const size = getObjectDefinition(object.type).getSize(object.props);

	return getAxisAlignedBox({ position: object.position, rotation: object.rotation, size });
}

// World axes along which the object can be resized, taking its rotation into account
export function getResizableWorldAxes(object: SceneObject): Axis[] {
	const { resizableAxes } = getObjectDefinition(object.type);
	const axisMapping = getAxisMapping(object.rotation);

	return WORLD_AXES.filter((worldAxis) => resizableAxes.includes(axisMapping[worldAxis]));
}

// Whether the object stays still along a world axis when a set of objects containing it is resized
export function isAnchoredAlongAxis(object: SceneObject, worldAxis: Axis): boolean {
	const { anchoredAxes = [] } = getObjectDefinition(object.type);

	return anchoredAxes.includes(getAxisMapping(object.rotation)[worldAxis]);
}

// Box a resize of the objects works on: along each axis, the box of the objects that aren't anchored
// along it. So a face handle sits on the face that really moves, even if an anchored object sticks out.
export function getResizeBox(objects: SceneObject[]): AxisAlignedBox {
	return WORLD_AXES.reduce(
		(resizeBox, axis) => {
			const boxes = objects.filter((object) => !isAnchoredAlongAxis(object, axis)).map(getObjectBox);

			if (boxes.length === 0) return resizeBox;

			const { min, max } = getUnionBox(boxes);

			return {
				min: { ...resizeBox.min, [axis]: min[axis] },
				max: { ...resizeBox.max, [axis]: max[axis] },
			};
		},
		getUnionBox(objects.map(getObjectBox)),
	);
}
