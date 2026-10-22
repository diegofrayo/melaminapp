import { getUnionBox } from "../../core/bounds";
import { getObjectBox, getResizableWorldAxes } from "../../objects/registry";
import type { SceneObject } from "../../objects/scene-object.types";
import type { CornerSides } from "./corner-resize-drag";
import CornerResizeHandle from "./corner-resize-handle";
import ResizeHandle from "./resize-handle";

const AXES = ["x", "y", "z"] as const;
const SIDES = [1, -1] as const;
const CORNERS: CornerSides[] = SIDES.flatMap((x) =>
	SIDES.flatMap((y) => SIDES.map((z) => ({ x, y, z }))),
);

type ResizeHandlesProps = {
	// A single object, or a set of objects resized as a single piece (e.g. a group)
	objects: SceneObject[];
};

function ResizeHandles({ objects }: ResizeHandlesProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const box = getUnionBox(objects.map(getObjectBox));
	const objectIds = objects.map(({ id }) => id);
	// NOTE: A set of objects can be resized along an axis if any of them can stretch along it
	const axes = AXES.filter((axis) =>
		objects.some((object) => getResizableWorldAxes(object).includes(axis)),
	);
	// NOTE: Only a single object with at least 2 resizable axes gets corner handles
	const [singleObject] = objects;
	const hasCornerHandles = objects.length === 1 && singleObject !== undefined && axes.length >= 2;

	return (
		<group>
			{axes.flatMap((axis) =>
				SIDES.map((side) => (
					<ResizeHandle
						key={`${axis}${side}`}
						axis={axis}
						box={box}
						objectIds={objectIds}
						side={side}
					/>
				)),
			)}
			{hasCornerHandles &&
				CORNERS.map((sides) => (
					<CornerResizeHandle
						key={`${sides.x}${sides.y}${sides.z}`}
						box={box}
						objectId={singleObject.id}
						resizableAxes={axes}
						sides={sides}
					/>
				))}
		</group>
	);
}

export default ResizeHandles;
