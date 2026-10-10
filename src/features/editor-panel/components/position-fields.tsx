import { Box, NumberInput, Text } from "~/components/primitive";
import { editorCommands, getObjectBox, type SceneObject } from "~/features/editor-3d";

type PositionFieldsProps = {
	object: SceneObject;
};

// NOTE: Shows the min corner (left, bottom, back) instead of the center, because it maps to how
//       furniture is measured: "this shelf is 400 mm above the floor"
function PositionFields({ object }: PositionFieldsProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const corner = getObjectBox(object).min;

	// --- HANDLERS ---
	function handleXChange(value: number): void {
		editorCommands.moveObjectCorner(object.id, { x: value });
	}

	function handleYChange(value: number): void {
		editorCommands.moveObjectCorner(object.id, { y: value });
	}

	function handleZChange(value: number): void {
		editorCommands.moveObjectCorner(object.id, { z: value });
	}

	return (
		<Box className="flex flex-col gap-2">
			<Box className="grid grid-cols-3 gap-2">
				<NumberInput
					label="X"
					step={10}
					unit="mm"
					value={corner.x}
					onValueChange={handleXChange}
				/>
				<NumberInput
					label="Elevation"
					min={0}
					step={10}
					unit="mm"
					value={corner.y}
					onValueChange={handleYChange}
				/>
				<NumberInput
					label="Z"
					step={10}
					unit="mm"
					value={corner.z}
					onValueChange={handleZChange}
				/>
			</Box>
			<Text className="text-xs text-neutral-400">Measured from the left, bottom and back corner.</Text>
		</Box>
	);
}

export default PositionFields;
