import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Paragraph, Select } from "~/components/primitive";

import { EDGE_GRAIN_DIRECTIONS, GRAIN_DIRECTIONS, SHEET_EDGES } from "./wood-sheet.constants";
import type {
	EdgeGrainDirection,
	GrainDirection,
	SheetEdge,
	WoodSheetEdgeFinish,
	WoodSheetProps,
} from "./wood-sheet.types";

// --- GRAIN DIRECTION (FACES) ---

type GrainDirectionSelectProps = {
	// NOTE: `null` when no direction is selected (e.g. several sheets with different directions)
	value: GrainDirection | null;

	onValueChange: (value: GrainDirection) => void;
};

export function GrainDirectionSelect({
	value,
	onValueChange,
}: GrainDirectionSelectProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const options = GRAIN_DIRECTIONS.map((direction) => ({
		label: content.grainDirections[direction].value,
		value: direction,
	}));

	return (
		<GrainSelect
			label={content.grainDirection.value}
			options={options}
			value={value}
			onValueChange={onValueChange}
		/>
	);
}

// --- GRAIN DIRECTION (EDGES) ---

type EdgeGrainDirectionSelectProps = {
	value: EdgeGrainDirection;

	onValueChange: (value: EdgeGrainDirection) => void;
};

function EdgeGrainDirectionSelect({
	value,
	onValueChange,
}: EdgeGrainDirectionSelectProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const options = EDGE_GRAIN_DIRECTIONS.map((direction) => ({
		label: content.edgeGrainDirections[direction].value,
		value: direction,
	}));

	return (
		<GrainSelect
			label={content.grainDirection.value}
			options={options}
			value={value}
			onValueChange={onValueChange}
		/>
	);
}

// --- EDGES ---

type WoodSheetEdgesFieldsProps = {
	edges: WoodSheetProps["edges"];

	onEdgesChange: (edges: WoodSheetProps["edges"]) => void;
};

export function WoodSheetEdgesFields({
	edges,
	onEdgesChange,
}: WoodSheetEdgesFieldsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- HANDLERS ---
	// NOTE: The whole `edges` object is sent because object props are shallow-merged
	function handleEdgeFinishChange({ edge, finish }: EdgeFinishChange): void {
		onEdgesChange({ ...edges, [edge]: finish });
	}

	return (
		<Box className="flex flex-col gap-2">
			<Paragraph className="text-xs text-neutral-500">{content.edges}</Paragraph>
			{SHEET_EDGES.map((edge) => (
				<EdgeFinishFields
					key={edge}
					edge={edge}
					finish={edges[edge]}
					onFinishChange={handleEdgeFinishChange}
				/>
			))}
		</Box>
	);
}

// --- COMPONENTS ---

type EdgeFinishChange = {
	edge: SheetEdge;
	finish: WoodSheetEdgeFinish;
};

type EdgeFinishFieldsProps = {
	edge: SheetEdge;
	finish: WoodSheetEdgeFinish;

	onFinishChange: (change: EdgeFinishChange) => void;
};

function EdgeFinishFields({ edge, finish, onFinishChange }: EdgeFinishFieldsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- STYLES ---
	const classes = {
		toggle: cn(
			"border border-neutral-300 text-xs",
			finish.isTextured && "border-sky-500 bg-sky-50 text-sky-700 hover:bg-sky-100",
		),
	};

	// --- HANDLERS ---
	function handleTexturedClick(): void {
		onFinishChange({ edge, finish: { ...finish, isTextured: !finish.isTextured } });
	}

	function handleGrainDirectionChange(grainDirection: EdgeGrainDirection): void {
		onFinishChange({ edge, finish: { ...finish, grainDirection } });
	}

	return (
		<Box className="flex flex-col gap-1.5 rounded-md border border-neutral-200 p-2">
			<Box className="flex items-center justify-between gap-2">
				<Paragraph className="text-sm text-neutral-700">{content.edgeNames[edge]}</Paragraph>
				<Button
					aria-pressed={finish.isTextured}
					className={classes.toggle}
					size="SM"
					variant="GHOST"
					onClick={handleTexturedClick}
				>
					{content.textured}
				</Button>
			</Box>
			{finish.isTextured && (
				<EdgeGrainDirectionSelect
					value={finish.grainDirection}
					onValueChange={handleGrainDirectionChange}
				/>
			)}
		</Box>
	);
}

type GrainSelectOption<TValue extends string> = {
	label: string;
	value: TValue;
};

type GrainSelectProps<TValue extends string> = {
	label: string;
	options: Array<GrainSelectOption<TValue>>;

	// NOTE: `null` shows no value
	value: TValue | null;

	onValueChange: (value: TValue) => void;
};

function GrainSelect<TValue extends string>({
	label,
	options,
	value,
	onValueChange,
}: GrainSelectProps<TValue>): React.ReactElement {
	// --- HOOKS ---
	const selectId = useId();

	// --- COMPUTED STATES ---
	const selectedOption = options.find((option) => option.value === value);

	// --- STYLES ---
	const classes = {
		container: "flex flex-col gap-1",
		label: "mb-0 text-xs font-normal text-neutral-500",
		trigger:
			"h-8 rounded-md border border-neutral-300 bg-white px-2 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
		item: "text-sm",
	};

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		const option = options.find((item) => item.value === newValue);

		if (option === undefined) return;

		onValueChange(option.value);
	}

	return (
		<Select
			className={classes.trigger}
			componentProps={{ label }}
			containerProps={{ className: classes.container }}
			formattedValue={selectedOption?.label ?? ""}
			id={selectId}
			labelProps={{ className: classes.label }}
			// NOTE: An empty value matches no option, so the select shows no value
			value={selectedOption?.value ?? ""}
			onValueChange={handleValueChange}
		>
			{options.map((option) => (
				<Select.Item
					key={option.value}
					className={classes.item}
					value={option.value}
				>
					{option.label}
				</Select.Item>
			))}
		</Select>
	);
}
