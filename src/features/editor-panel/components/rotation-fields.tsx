import { Box, Button, Icon, InlineText } from "~/components/primitive";
import { editorCommands, type Axis, type SceneObject } from "~/features/editor-3d";

const AXES: Axis[] = ["x", "y", "z"];

type RotationFieldsProps = {
	object: SceneObject;
};

function RotationFields({ object }: RotationFieldsProps): React.ReactElement {
	return (
		<Box className="flex flex-col gap-1">
			{AXES.map((axis) => (
				<RotationAxisRow
					key={axis}
					axis={axis}
					degrees={object.rotation[axis]}
					objectId={object.id}
				/>
			))}
		</Box>
	);
}

export default RotationFields;

// --- COMPONENTS ---

type RotationAxisRowProps = {
	axis: Axis;
	degrees: number;
	objectId: string;
};

function RotationAxisRow({ axis, degrees, objectId }: RotationAxisRowProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const axisLabel = axis.toUpperCase();

	// --- HANDLERS ---
	function handleRotateCounterClockwiseClick(): void {
		editorCommands.rotateObject(objectId, axis, -1);
	}

	function handleRotateClockwiseClick(): void {
		editorCommands.rotateObject(objectId, axis, 1);
	}

	return (
		<Box className="flex items-center gap-2">
			<InlineText className="w-4 text-xs font-medium text-neutral-500">{axisLabel}</InlineText>
			<Button
				aria-label={`Rotate -90° around ${axisLabel}`}
				size="sm"
				variant="ghost"
				onClick={handleRotateCounterClockwiseClick}
			>
				<Icon icon="ROTATE_CCW" />
			</Button>
			<InlineText className="w-10 text-center text-sm tabular-nums">{degrees}°</InlineText>
			<Button
				aria-label={`Rotate +90° around ${axisLabel}`}
				size="sm"
				variant="ghost"
				onClick={handleRotateClockwiseClick}
			>
				<Icon icon="ROTATE_CW" />
			</Button>
		</Box>
	);
}
