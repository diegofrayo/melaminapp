import cn from "@diegofrayo-pkg/cn";

import { Button, Icon, Text } from "~/components/primitive";
import {
	editorCommands,
	getObjectDefinition,
	useSceneObjects,
	useSelectedObjectId,
	type SceneObject,
} from "~/features/editor-3d";

import PanelSection from "./panel-section";

function SceneObjectsList(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const selectedObjectId = useSelectedObjectId();

	return (
		<PanelSection title="Objects">
			{objects.length === 0 && (
				<Text className="text-sm text-neutral-500">The scene is empty. Add a wood sheet to start.</Text>
			)}
			<ul className="flex max-h-48 flex-col gap-1 overflow-y-auto">
				{objects.map((object) => (
					<SceneObjectsListItem
						key={object.id}
						isSelected={object.id === selectedObjectId}
						object={object}
					/>
				))}
			</ul>
		</PanelSection>
	);
}

export default SceneObjectsList;

// --- COMPONENTS ---

type SceneObjectsListItemProps = {
	isSelected: boolean;
	object: SceneObject;
};

function SceneObjectsListItem({ isSelected, object }: SceneObjectsListItemProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { icon } = getObjectDefinition(object.type);

	// --- STYLES ---
	const classes = {
		button: cn("w-full justify-start", isSelected && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	// --- HANDLERS ---
	function handleClick(): void {
		editorCommands.selectObject(object.id);
	}

	return (
		<li>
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
		</li>
	);
}
