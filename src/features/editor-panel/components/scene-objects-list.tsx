import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Icon, Text } from "~/components/primitive";
import {
	editorCommands,
	getObjectDefinition,
	useSceneGroups,
	useSceneObjects,
	useSelectedObjectIds,
	useSelection,
	type SceneGroup,
	type SceneObject,
} from "~/features/editor-3d";

import PanelSection from "./panel-section";
import VisibilityToggle from "./visibility-toggle";

// Objects tree: groups (pieces of furniture) with their objects, followed by the ungrouped objects
function SceneObjectsList(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const selectedObjectIds = useSelectedObjectIds();
	const selection = useSelection();

	// --- COMPUTED STATES ---
	const ungroupedObjects = objects.filter((object) => object.groupId === null);
	const selectedGroupId = selection.kind === "group" ? selection.group.id : null;
	const hiddenObjectsCount = objects.filter((object) => object.isHidden).length;

	// --- HANDLERS ---
	function handleShowAllClick(): void {
		editorCommands.showAllObjects();
	}

	return (
		<PanelSection title="Objects">
			{objects.length === 0 && (
				<Text className="text-sm text-neutral-500">The scene is empty. Add a wood sheet to start.</Text>
			)}
			<ul className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
				{groups.map((group) => (
					<GroupListItem
						key={group.id}
						group={group}
						isSelected={group.id === selectedGroupId}
						objects={objects.filter((object) => object.groupId === group.id)}
						selectedObjectIds={selectedObjectIds}
					/>
				))}
				{ungroupedObjects.map((object) => (
					<ObjectListItem
						key={object.id}
						isSelected={selectedObjectIds.includes(object.id)}
						object={object}
					/>
				))}
			</ul>
			{hiddenObjectsCount > 0 && (
				<Button
					className="self-start"
					size="sm"
					title="Show all hidden objects (Shift + H)"
					variant="ghost"
					onClick={handleShowAllClick}
				>
					<Icon icon="EYE" />
					Show all ({hiddenObjectsCount} hidden)
				</Button>
			)}
		</PanelSection>
	);
}

export default SceneObjectsList;

// --- COMPONENTS ---

type GroupListItemProps = {
	group: SceneGroup;
	isSelected: boolean;
	objects: SceneObject[];
	selectedObjectIds: string[];
};

function GroupListItem({
	group,
	isSelected,
	objects,
	selectedObjectIds,
}: GroupListItemProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const isHidden = objects.every((object) => object.isHidden);

	// --- STYLES ---
	const classes = {
		row: cn("flex items-center", isHidden && "opacity-50"),
		button: cn("min-w-0 flex-1 justify-start", isSelected && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	// --- HANDLERS ---
	function handleClick(event: React.MouseEvent): void {
		const [firstObject] = objects;

		if (isToggleClick(event) && firstObject) {
			editorCommands.selectObject(firstObject.id, { mode: "toggle" });
		} else {
			editorCommands.selectGroup(group.id);
		}
	}

	return (
		<li>
			<Box className={classes.row}>
				<Button
					aria-pressed={isSelected}
					className={classes.button}
					size="sm"
					variant="ghost"
					onClick={handleClick}
				>
					<Icon icon="FURNITURE" />
					{group.name}
				</Button>
				<VisibilityToggle
					isHidden={isHidden}
					label={group.name}
					objectIds={objects.map(({ id }) => id)}
				/>
			</Box>
			<ul className="ml-4 flex flex-col gap-0.5 border-l border-neutral-200 pl-1">
				{objects.map((object) => (
					<ObjectListItem
						key={object.id}
						isSelected={!isSelected && selectedObjectIds.includes(object.id)}
						object={object}
					/>
				))}
			</ul>
		</li>
	);
}

type ObjectListItemProps = {
	isSelected: boolean;
	object: SceneObject;
};

function ObjectListItem({ isSelected, object }: ObjectListItemProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { icon } = getObjectDefinition(object.type);

	// --- STYLES ---
	const classes = {
		row: cn("flex items-center", object.isHidden && "opacity-50"),
		button: cn("min-w-0 flex-1 justify-start", isSelected && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	// --- HANDLERS ---
	// NOTE: From the list, a click selects only this object, even if it belongs to a group
	function handleClick(event: React.MouseEvent): void {
		editorCommands.selectObject(object.id, { mode: isToggleClick(event) ? "toggle" : "single" });
	}

	return (
		<li className={classes.row}>
			<Button
				aria-pressed={isSelected}
				className={classes.button}
				size="sm"
				variant="ghost"
				onClick={handleClick}
			>
				<Icon icon={icon} />
				{object.name}
			</Button>
			<VisibilityToggle
				isHidden={object.isHidden}
				label={object.name}
				objectIds={[object.id]}
			/>
		</li>
	);
}

// --- UTILS ---

function isToggleClick(event: React.MouseEvent): boolean {
	return event.metaKey || event.ctrlKey;
}
