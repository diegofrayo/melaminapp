import {
	useIsMeasureToolActive,
	useIsMovingModeActive,
	useIsPlacementActive,
	useSceneObjects,
	useSelectedObjectIds,
	useSelection,
	type Selection,
} from "../api";
import { getUnionBox } from "../core/bounds";
import CornerMovePreview from "../interactions/corner-move/corner-move-preview";
import SourceCornerMarkers from "../interactions/corner-move/source-corner-markers";
import MeasurePreview from "../interactions/measure/measure-preview";
import PlacementPreview from "../interactions/placement/placement-preview";
import ResizeHandles from "../interactions/resize/resize-handles";
import SnapGuides from "../interactions/snapping/snap-guides";
import { getObjectBox, isGuideObject } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import SceneObjectNode from "./scene-object-node";
import SelectionBox from "./selection-box";
import SelectionDimensions from "./selection-dimensions";

function SceneObjects(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const selectedObjectIds = useSelectedObjectIds();
	const selection = useSelection();
	const isMovingModeActive = useIsMovingModeActive();
	const isMeasureToolActive = useIsMeasureToolActive();
	const isPlacementActive = useIsPlacementActive();

	// --- COMPUTED STATES ---
	// NOTE: Guides have no box, so they're left out of the selection box, its dimensions and the snap
	//       guides (a selection of only guides shows none of them)
	const selectedObjects = getSelectedObjects(selection).filter((object) => !isGuideObject(object));
	const selectionBox =
		selectedObjects.length > 0 ? getUnionBox(selectedObjects.map(getObjectBox)) : null;
	const isSetOfObjectsSelected = selection.kind === "group" || selection.kind === "multiple";
	// NOTE: The moving mode only allows moving, the "Medir" tool only measuring and the placement mode
	//       only inserting, so the resize handles are hidden while any of them is active
	const isResizingAllowed = !isMovingModeActive && !isMeasureToolActive && !isPlacementActive;
	const isObjectResizable =
		isResizingAllowed &&
		selection.kind === "object" &&
		!selection.object.isHidden &&
		!isGuideObject(selection.object);
	const isGroupResizable = isResizingAllowed && selection.kind === "group";

	return (
		<group>
			{objects
				.filter((object) => !object.isHidden)
				.map((object) => (
					<SceneObjectNode
						key={object.id}
						isSelected={selectedObjectIds.includes(object.id)}
						object={object}
					/>
				))}
			{isObjectResizable && <ResizeHandles objects={[selection.object]} />}
			{isGroupResizable && <ResizeHandles objects={selection.objects} />}
			{isSetOfObjectsSelected && selectionBox !== null && <SelectionBox box={selectionBox} />}
			{selectionBox !== null && <SelectionDimensions box={selectionBox} />}
			<SnapGuides selectionBox={selectionBox} />
			<SourceCornerMarkers />
			<CornerMovePreview />
			<MeasurePreview />
			<PlacementPreview />
		</group>
	);
}

export default SceneObjects;

// --- UTILS ---

function getSelectedObjects(selection: Selection): SceneObject[] {
	if (selection.kind === "none") return [];
	if (selection.kind === "object") return [selection.object];

	return selection.objects;
}
