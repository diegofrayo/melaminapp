import { useIntlayer } from "next-intlayer";

import { Box, Paragraph, Title } from "~/components/primitive";

import { formatMeasurementDistance } from "../core/units";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";

type ViewerObjectDetailsProps = {
	// Required props
	object: SceneObject;
};

type DetailsValue = {
	label: string;
	millimeters: number;
};

// Read-only properties of the object selected in the viewer, floating at the top of the 3D view
function ViewerObjectDetails({ object }: ViewerObjectDetailsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("viewer-object-details");

	// --- COMPUTED STATES ---
	// NOTE: The size before applying the rotation, the same one the editor shows
	const size = getObjectDefinition(object.type).getSize(object.props);
	const positionValues: DetailsValue[] = [
		{ label: "X", millimeters: object.position.x },
		{ label: "Y", millimeters: object.position.y },
		{ label: "Z", millimeters: object.position.z },
	];
	// NOTE: Some objects don't have every dimension (e.g. a guide line has none, a measuring tape only a width)
	const sizeValues: DetailsValue[] = [
		{ label: content.width.value, millimeters: size.x },
		{ label: content.height.value, millimeters: size.y },
		{ label: content.thickness.value, millimeters: size.z },
	].filter(({ millimeters }) => millimeters > 0);

	return (
		<section
			aria-label={content.label.value}
			className={viewerObjectDetailsStyles.container}
		>
			<Title
				as="h2"
				className={viewerObjectDetailsStyles.title}
			>
				{object.name}
			</Title>
			<Box className={viewerObjectDetailsStyles.columns}>
				<DetailsList
					title={content.position.value}
					values={positionValues}
				/>
				{sizeValues.length > 0 && (
					<DetailsList
						title={content.size.value}
						values={sizeValues}
					/>
				)}
			</Box>
		</section>
	);
}

// --- STYLES ---

const viewerObjectDetailsStyles = {
	container:
		"absolute top-4 left-1/2 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col gap-2 rounded-md border border-neutral-200 bg-white/95 p-3 shadow-sm",
	title: "truncate text-sm",
	columns: "grid grid-cols-2 gap-3",
};

export default ViewerObjectDetails;

// --- COMPONENTS ---

// => DetailsList <=

type DetailsListProps = {
	title: string;
	values: DetailsValue[];
};

function DetailsList({ title, values }: DetailsListProps): React.ReactElement {
	return (
		<Box className={detailsListStyles.list}>
			<Paragraph className={detailsListStyles.title}>{title}</Paragraph>
			<dl className={detailsListStyles.values}>
				{values.map(({ label, millimeters }) => (
					<Box
						key={label}
						className={detailsListStyles.row}
					>
						<dt className={detailsListStyles.label}>{label}</dt>
						<dd className={detailsListStyles.value}>{formatMeasurementDistance(millimeters)}</dd>
					</Box>
				))}
			</dl>
		</Box>
	);
}

const detailsListStyles = {
	list: "flex min-w-0 flex-col gap-1",
	title: "text-xs font-medium text-neutral-500",
	values: "flex flex-col gap-0.5",
	row: "flex items-baseline justify-between gap-2 text-xs",
	label: "text-neutral-500",
	value: "whitespace-nowrap text-neutral-900 tabular-nums",
};
