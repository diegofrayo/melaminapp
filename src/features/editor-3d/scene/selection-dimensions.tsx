import { Html } from "@react-three/drei";

import { InlineText } from "~/components/primitive";

import type { AxisAlignedBox, Vector3 } from "../core/types";
import { vectorToSceneUnits } from "../core/units";

type SelectionDimensionsProps = {
	box: AxisAlignedBox;
};

// Labels with the size of the selected object on each axis. They update live while dragging.
function SelectionDimensions({ box }: SelectionDimensionsProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const center = {
		x: (box.min.x + box.max.x) / 2,
		y: (box.min.y + box.max.y) / 2,
		z: (box.min.z + box.max.z) / 2,
	};
	const size = {
		x: box.max.x - box.min.x,
		y: box.max.y - box.min.y,
		z: box.max.z - box.min.z,
	};

	return (
		<group>
			{/* NOTE: The pixel offsets keep the labels away from the resize handles. Flat objects (like
			    the measuring tape) have no size on some axes, so those labels are skipped */}
			{size.x > 0 && (
				<DimensionLabel
					offset="translate(-50%, 18px)"
					position={{ x: center.x, y: box.min.y, z: box.max.z }}
					value={size.x}
				/>
			)}
			{size.y > 0 && (
				<DimensionLabel
					offset="translate(calc(-100% - 18px), -50%)"
					position={{ x: box.min.x, y: center.y, z: box.max.z }}
					value={size.y}
				/>
			)}
			{size.z > 0 && (
				<DimensionLabel
					offset="translate(18px, -50%)"
					position={{ x: box.max.x, y: box.min.y, z: center.z }}
					value={size.z}
				/>
			)}
		</group>
	);
}

export default SelectionDimensions;

// --- COMPONENTS ---

type DimensionLabelProps = {
	offset: string;
	position: Vector3;
	value: number;
};

function DimensionLabel({ offset, position, value }: DimensionLabelProps): React.ReactElement {
	return (
		<Html
			position={vectorToSceneUnits(position)}
			style={{ pointerEvents: "none", transform: offset }}
			zIndexRange={[10, 0]}
		>
			<InlineText className="block rounded bg-neutral-900/85 px-1.5 py-0.5 text-[11px] whitespace-nowrap text-white tabular-nums">
				{formatMillimeters(value)}
			</InlineText>
		</Html>
	);
}

// --- UTILS ---

function formatMillimeters(value: number): string {
	return `${Math.round(value * 10) / 10} mm`;
}
