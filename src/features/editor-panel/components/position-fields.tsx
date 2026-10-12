import { useIntlayer } from "next-intlayer";

import { Box, NumberInput, Paragraph } from "~/components/primitive";
import { formatCentimeters, type Vector3 } from "~/features/editor-3d";

type PositionFieldsProps = {
	// Min corner (left, bottom, back) of the object or set of objects
	corner: Vector3;

	// Event handlers
	onCornerChange: (corner: Partial<Vector3>) => void;
};

// NOTE: Shows the min corner instead of the center, because it maps to how furniture is measured:
//       "this shelf is 400 mm above the floor"
function PositionFields({ corner, onCornerChange }: PositionFieldsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- HANDLERS ---
	function handleXChange(value: number): void {
		onCornerChange({ x: value });
	}

	function handleYChange(value: number): void {
		onCornerChange({ y: value });
	}

	function handleZChange(value: number): void {
		onCornerChange({ z: value });
	}

	return (
		<Box className="flex flex-col gap-2">
			<Box className="grid grid-cols-3 gap-2">
				<NumberInput
					label="X"
					formatHint={formatCentimeters}
					step={1}
					unit="mm"
					value={corner.x}
					onValueChange={handleXChange}
				/>
				<NumberInput
					label={content.position.elevation.value}
					min={0}
					formatHint={formatCentimeters}
					step={1}
					unit="mm"
					value={corner.y}
					onValueChange={handleYChange}
				/>
				<NumberInput
					label="Z"
					formatHint={formatCentimeters}
					step={1}
					unit="mm"
					value={corner.z}
					onValueChange={handleZChange}
				/>
			</Box>
			<Paragraph className="text-xs text-neutral-400">{content.position.cornerHint}</Paragraph>
		</Box>
	);
}

export default PositionFields;
