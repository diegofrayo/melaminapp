import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Paragraph, Select } from "~/components/primitive";
import {
	DEFAULT_DOOR_OPENING_DIRECTION,
	DOOR_OPENING_DIRECTIONS,
	SCENE_ACTION_TYPES,
	type DoorOpeningDirection,
	type SceneAction,
	type SceneActionType,
} from "~/features/editor-3d";

import PanelSection from "./panel-section";

type SceneActionSectionProps = {
	action: SceneAction | null;
	// Whether "Abrir cajón" can be chosen: only groups with a telescopic rail
	canOpenDrawer: boolean;

	onActionChange: (action: SceneAction | null) => void;
};

// "Acción" section of the inspector of a wood sheet or a group: what its marker does in the viewer (see
// docs/specs/object-actions.md). It changes nothing in the editor's 3D view.
// NOTE: A drawer whose group lost its rails keeps showing its option, with a warning, until it's changed
function SceneActionSection({
	action,
	canOpenDrawer,
	onActionChange,
}: SceneActionSectionProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const actionType = action?.type ?? NO_ACTION;
	const isInactiveDrawer = action?.type === "open-drawer" && !canOpenDrawer;
	const typeOptions = ACTION_TYPE_OPTIONS.filter(
		(type) => type !== "open-drawer" || canOpenDrawer || isInactiveDrawer,
	).map((type) => ({ label: content.sceneAction.types[type].value, value: type }));
	const directionOptions = DOOR_OPENING_DIRECTIONS.map((direction) => ({
		label: content.sceneAction.directions[direction].value,
		value: direction,
	}));

	// --- HANDLERS ---
	function handleTypeChange(type: ActionTypeOption): void {
		if (type === actionType) return;

		onActionChange(createAction(type));
	}

	function handleDirectionChange(direction: DoorOpeningDirection): void {
		onActionChange({ type: "open-door", direction });
	}

	return (
		<PanelSection title={content.sceneAction.title.value}>
			<Box className={sceneActionSectionStyles.fields}>
				<ActionSelect
					label={content.sceneAction.type.value}
					options={typeOptions}
					value={actionType}
					onValueChange={handleTypeChange}
				/>
				{action?.type === "open-door" && (
					<>
						<ActionSelect
							label={content.sceneAction.direction.value}
							options={directionOptions}
							value={action.direction}
							onValueChange={handleDirectionChange}
						/>
						<Paragraph className={sceneActionSectionStyles.hint}>
							{content.sceneAction.doorHint.value}
						</Paragraph>
					</>
				)}
				{isInactiveDrawer && (
					<Paragraph className={sceneActionSectionStyles.warning}>
						{content.sceneAction.drawerWithoutRail.value}
					</Paragraph>
				)}
			</Box>
		</PanelSection>
	);
}

// --- STYLES ---

const sceneActionSectionStyles = {
	fields: cn("flex flex-col gap-3"),
	hint: cn("text-xs text-neutral-500"),
	warning: cn("rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-800"),
};

export default SceneActionSection;

// --- COMPONENTS ---

// => ActionSelect <=

type ActionSelectOption<TValue extends string> = {
	label: string;
	value: TValue;
};

type ActionSelectProps<TValue extends string> = {
	label: string;
	options: Array<ActionSelectOption<TValue>>;
	value: TValue;

	onValueChange: (value: TValue) => void;
};

function ActionSelect<TValue extends string>({
	label,
	options,
	value,
	onValueChange,
}: ActionSelectProps<TValue>): React.ReactElement {
	// --- HOOKS ---
	const selectId = useId();

	// --- COMPUTED STATES ---
	const selectedOption = options.find((option) => option.value === value);

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		const option = options.find((item) => item.value === newValue);

		if (option === undefined) return;

		onValueChange(option.value);
	}

	return (
		<Select
			className={actionSelectStyles.trigger}
			componentProps={{ label }}
			containerProps={{ className: actionSelectStyles.container }}
			formattedValue={selectedOption?.label ?? ""}
			id={selectId}
			labelProps={{ className: actionSelectStyles.label }}
			value={value}
			onValueChange={handleValueChange}
		>
			{options.map((option) => (
				<Select.Item
					key={option.value}
					className={actionSelectStyles.item}
					value={option.value}
				>
					{option.label}
				</Select.Item>
			))}
		</Select>
	);
}

const actionSelectStyles = {
	container: cn("flex flex-col gap-1"),
	label: cn("mb-0 text-xs font-normal text-neutral-500"),
	trigger: cn(
		"h-8 rounded-md border border-neutral-300 bg-white px-2",
		"focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
	),
	item: cn("text-sm"),
};

// --- CONSTANTS ---

const NO_ACTION = "none";

type ActionTypeOption = SceneActionType | typeof NO_ACTION;

const ACTION_TYPE_OPTIONS: ActionTypeOption[] = [NO_ACTION, ...SCENE_ACTION_TYPES];

// --- UTILS ---

function createAction(type: ActionTypeOption): SceneAction | null {
	if (type === NO_ACTION) return null;
	if (type === "open-drawer") return { type: "open-drawer" };

	return { type: "open-door", direction: DEFAULT_DOOR_OPENING_DIRECTION };
}
