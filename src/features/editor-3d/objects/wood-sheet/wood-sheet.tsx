import { Edges } from "@react-three/drei";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import {
	SELECTED_SHEET_OUTLINE_COLOR,
	SELECTED_SHEET_OUTLINE_WIDTH,
	SHEET_OUTLINE_COLOR,
	SHEET_OUTLINE_WIDTH,
} from "./wood-sheet.constants";
import type { SheetLikeObject } from "./wood-sheet.types";

// NOTE: Plain box with a single color. It's shared by telescopic rails and shapes, and it's also what a
//       wood sheet shows while its wood grain texture is loading (see `wood-sheet.textured.tsx`).
function WoodSheet({
	object,
	isSelected,
}: SceneObjectComponentProps<SheetLikeObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const { color, height, thickness, width } = object.props;
	const geometrySize: [number, number, number] = [
		mmToSceneUnits(width),
		mmToSceneUnits(height),
		mmToSceneUnits(thickness),
	];

	return (
		<mesh
			castShadow
			receiveShadow
		>
			<boxGeometry args={geometrySize} />
			<meshStandardMaterial color={color} />
			<Edges
				color={isSelected ? SELECTED_SHEET_OUTLINE_COLOR : SHEET_OUTLINE_COLOR}
				lineWidth={isSelected ? SELECTED_SHEET_OUTLINE_WIDTH : SHEET_OUTLINE_WIDTH}
			/>
		</mesh>
	);
}

export default WoodSheet;
