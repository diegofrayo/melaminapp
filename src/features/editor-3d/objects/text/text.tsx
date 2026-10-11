import { Suspense } from "react";
import { Edges, Text as TroikaText } from "@react-three/drei";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import { MM_PER_PX, TEXT_LINE_HEIGHT } from "./text.constants";
import type { TextObject } from "./text.types";

const SELECTED_EDGE_COLOR = "#0ea5e9";

// The object name written in the scene, wrapped at the width of its box
function Text({ object, isSelected }: SceneObjectComponentProps<TextObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const { color, fontSize, height, width } = object.props;
	const sceneWidth = mmToSceneUnits(width);
	const sceneHeight = mmToSceneUnits(height);

	return (
		<group>
			{/* NOTE: The glyphs are too thin to be clicked comfortably, so an invisible plane covering
			    the whole box receives the pointer events */}
			<mesh>
				<planeGeometry args={[sceneWidth, sceneHeight]} />
				<meshBasicMaterial
					depthWrite={false}
					opacity={0}
					transparent
				/>
				{/* NOTE: The text keeps its own color, so the selection is shown by outlining its box */}
				{isSelected && <Edges color={SELECTED_EDGE_COLOR} />}
			</mesh>
			<Suspense fallback={null}>
				<TroikaText
					color={color}
					fontSize={mmToSceneUnits(fontSize * MM_PER_PX)}
					lineHeight={TEXT_LINE_HEIGHT}
					maxWidth={sceneWidth}
					textAlign="center"
				>
					{object.name}
				</TroikaText>
			</Suspense>
		</group>
	);
}

export default Text;
