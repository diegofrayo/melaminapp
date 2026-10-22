import { useIntlayer } from "next-intlayer";

import { Box, NumberInput, Paragraph } from "~/components/primitive";
import { formatCentimeters, GUIDE_LINE_MOVABLE_AXES, type Vector3 } from "~/features/editor-3d";

type GuideLinePositionFieldsProps = {
	// Axis the line runs along: "y" for vertical guides, "x" for horizontal ones
	axis: keyof typeof GUIDE_LINE_MOVABLE_AXES;
	// In millimeters: the point of the line stored as the guide's position
	position: Vector3;

	// Event handlers
	onPositionChange: (position: Partial<Vector3>) => void;
};

// Only the axes a guide can move along are shown (see `GUIDE_LINE_MOVABLE_AXES`): X and Z for vertical
// guides, elevation and Z for horizontal ones
function GuideLinePositionFields({
	axis,
	position,
	onPositionChange,
}: GuideLinePositionFieldsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const [firstAxis] = GUIDE_LINE_MOVABLE_AXES[axis];
	const isVertical = axis === "y";

	// --- HANDLERS ---
	function handleFirstAxisChange(value: number): void {
		onPositionChange({ [firstAxis]: value });
	}

	function handleZChange(value: number): void {
		onPositionChange({ z: value });
	}

	return (
		<Box className="flex flex-col gap-2">
			<Box className="grid grid-cols-2 gap-2">
				<NumberInput
					label={isVertical ? "X" : content.position.elevation.value}
					formatHint={formatCentimeters}
					step={1}
					unit="mm"
					value={position[firstAxis]}
					onValueChange={handleFirstAxisChange}
					{...(isVertical ? {} : { min: 0 })}
				/>
				<NumberInput
					label="Z"
					formatHint={formatCentimeters}
					step={1}
					unit="mm"
					value={position.z}
					onValueChange={handleZChange}
				/>
			</Box>
			<Paragraph className="text-xs text-neutral-400">
				{isVertical ? content.position.verticalGuideHint : content.position.horizontalGuideHint}
			</Paragraph>
		</Box>
	);
}

export default GuideLinePositionFields;
