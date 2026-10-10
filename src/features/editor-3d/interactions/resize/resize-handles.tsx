import { getObjectBox, getResizableWorldAxes } from "../../objects/registry";
import type { SceneObject } from "../../objects/scene-object.types";
import ResizeHandle from "./resize-handle";

const SIDES = [1, -1] as const;

type ResizeHandlesProps = {
	object: SceneObject;
};

function ResizeHandles({ object }: ResizeHandlesProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const box = getObjectBox(object);
	const axes = getResizableWorldAxes(object);

	return (
		<group>
			{axes.flatMap((axis) =>
				SIDES.map((side) => (
					<ResizeHandle
						key={`${axis}${side}`}
						axis={axis}
						box={box}
						objectId={object.id}
						side={side}
					/>
				)),
			)}
		</group>
	);
}

export default ResizeHandles;
