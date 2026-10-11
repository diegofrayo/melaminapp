import { Suspense } from "react";
import { Text as TroikaText } from "@react-three/drei";
import type { Mesh } from "three";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import type { TextObject } from "./text.types";

const TEXT_COLOR = "#27272a";
const SELECTED_TEXT_COLOR = "#0ea5e9";

// The object name written in the scene, scaled down when needed to fit inside its box
function Text({ object, isSelected }: SceneObjectComponentProps<TextObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const { height, width } = object.props;
	const sceneWidth = mmToSceneUnits(width);
	const sceneHeight = mmToSceneUnits(height);

	// --- HANDLERS ---
	// NOTE: The text size depends on its content and font, which are only known once troika lays it
	//       out, so it's fitted into the box here instead of when rendering
	function handleSync(mesh: Mesh & { textRenderInfo?: { blockBounds: number[] } }): void {
		const blockBounds = mesh.textRenderInfo?.blockBounds;

		if (!blockBounds) return;

		const [minX = 0, minY = 0, maxX = 0, maxY = 0] = blockBounds;
		const textWidth = maxX - minX;
		const textHeight = maxY - minY;

		mesh.scale.setScalar(
			textWidth > 0 && textHeight > 0
				? Math.min(1, sceneWidth / textWidth, sceneHeight / textHeight)
				: 1,
		);
	}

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
			</mesh>
			<Suspense fallback={null}>
				<TroikaText
					color={isSelected ? SELECTED_TEXT_COLOR : TEXT_COLOR}
					fontSize={sceneHeight}
					whiteSpace="nowrap"
					onSync={handleSync}
				>
					{object.name}
				</TroikaText>
			</Suspense>
		</group>
	);
}

export default Text;
