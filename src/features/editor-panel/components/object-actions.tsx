import { Box, Button, Icon } from "~/components/primitive";
import { editorCommands } from "~/features/editor-3d";

type ObjectActionsProps = {
	objectId: string;
};

function ObjectActions({ objectId }: ObjectActionsProps): React.ReactElement {
	// --- HANDLERS ---
	function handleDuplicateClick(): void {
		editorCommands.duplicateObject(objectId);
	}

	function handleDeleteClick(): void {
		editorCommands.removeObject(objectId);
	}

	return (
		<Box className="grid grid-cols-2 gap-2">
			<Button
				title="Duplicate (Ctrl/⌘ + D)"
				variant="ghost"
				onClick={handleDuplicateClick}
			>
				<Icon icon="COPY" />
				Duplicate
			</Button>
			<Button
				className="text-red-600 hover:bg-red-50"
				title="Delete (Delete / Backspace)"
				variant="ghost"
				onClick={handleDeleteClick}
			>
				<Icon icon="TRASH" />
				Delete
			</Button>
		</Box>
	);
}

export default ObjectActions;
