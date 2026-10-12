import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, InlineText } from "~/components/primitive";
import type { Axis, Vector3 } from "~/features/editor-3d";

const AXES: Axis[] = ["x", "y", "z"];

type RotationFieldsProps = {
	// Optional props
	// NOTE: Only a single object has a rotation to show. Groups are rotated, but don't store one.
	rotation?: Vector3;

	// Event handlers
	onRotate: (axis: Axis, direction: 1 | -1) => void;
};

function RotationFields({ rotation, onRotate }: RotationFieldsProps): React.ReactElement {
	return (
		<Box className="flex flex-col gap-1">
			{AXES.map((axis) => (
				<RotationAxisRow
					key={axis}
					axis={axis}
					{...(rotation === undefined ? {} : { degrees: rotation[axis] })}
					onRotate={onRotate}
				/>
			))}
		</Box>
	);
}

export default RotationFields;

// --- COMPONENTS ---

type RotationAxisRowProps = {
	axis: Axis;
	degrees?: number;
	onRotate: (axis: Axis, direction: 1 | -1) => void;
};

function RotationAxisRow({ axis, degrees, onRotate }: RotationAxisRowProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const axisLabel = axis.toUpperCase();

	// --- HANDLERS ---
	function handleRotateCounterClockwiseClick(): void {
		onRotate(axis, -1);
	}

	function handleRotateClockwiseClick(): void {
		onRotate(axis, 1);
	}

	return (
		<Box className="flex items-center gap-2">
			<InlineText className="w-4 text-xs font-medium text-neutral-500">{axisLabel}</InlineText>
			<Button
				aria-label={`${content.rotation.rotateAround.value} ${axisLabel} -90°`}
				size="SM"
				variant="GHOST"
				onClick={handleRotateCounterClockwiseClick}
			>
				<Icon name="ROTATE_CCW" />
			</Button>
			{degrees !== undefined && (
				<InlineText className="w-10 text-center text-sm tabular-nums">{degrees}°</InlineText>
			)}
			<Button
				aria-label={`${content.rotation.rotateAround.value} ${axisLabel} +90°`}
				size="SM"
				variant="GHOST"
				onClick={handleRotateClockwiseClick}
			>
				<Icon name="ROTATE_CW" />
			</Button>
		</Box>
	);
}
