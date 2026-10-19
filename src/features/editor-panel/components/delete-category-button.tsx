import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { AlertDialog, Button, Icon } from "~/components/primitive";
import { editorCommands, type SceneCategory } from "~/features/editor-3d";

type DeleteCategoryButtonProps = {
	category: SceneCategory;
};

// Trash button of a category row. It asks for confirmation, and the contents of the category are
// not deleted: they move to the root of the list.
function DeleteCategoryButton({ category }: DeleteCategoryButtonProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- STATES & REFS ---
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	// --- COMPUTED STATES ---
	const actionLabel = `${content.categories.delete.value} ${category.name}`;

	// --- HANDLERS ---
	function handleClick(): void {
		setIsDialogOpen(true);
	}

	function handleConfirm(): void {
		editorCommands.deleteCategory(category.id);
		setIsDialogOpen(false);
	}

	return (
		<>
			<Button
				aria-label={actionLabel}
				className="shrink-0 px-2 text-neutral-400 hover:text-red-600"
				size="SM"
				title={actionLabel}
				variant="GHOST"
				onClick={handleClick}
			>
				<Icon name="TRASH" />
			</Button>
			<AlertDialog
				cancelButtonClassName="shrink-0 flex-none"
				cancelLabel={content.categories.deleteDialog.cancel.value}
				confirmButtonClassName="bg-red-600 hover:bg-red-700"
				confirmLabel={content.categories.deleteDialog.confirm.value}
				description={content.categories.deleteDialog.description.value}
				open={isDialogOpen}
				title={`${content.categories.deleteDialog.title.value} "${category.name}"?`}
				onConfirm={handleConfirm}
				onOpenChange={setIsDialogOpen}
			/>
		</>
	);
}

export default DeleteCategoryButton;
