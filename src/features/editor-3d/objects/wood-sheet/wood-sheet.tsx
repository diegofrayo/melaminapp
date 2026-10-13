import { Edges } from "@react-three/drei";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import type { SheetLikeObject } from "./wood-sheet.types";

const EDGE_COLOR = "#71717a";
const SELECTED_EDGE_COLOR = "#0ea5e9";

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
				color={isSelected ? SELECTED_EDGE_COLOR : EDGE_COLOR}
				lineWidth={isSelected ? 2.5 : 1}
			/>
		</mesh>
	);
}

export default WoodSheet;
