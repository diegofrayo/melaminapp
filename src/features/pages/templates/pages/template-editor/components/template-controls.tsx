import { useRef } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, InlineText, Tooltip } from "~/components/primitive";
import { useSaveShortcut } from "~/features/pages/editor/hooks/use-save-shortcut";

type TemplateControlsProps = {
	// Required props
	// NOTE: `false` while the editor is mounted but hidden (narrow window)
	areShortcutsEnabled: boolean;
	hasUnsavedChanges: boolean;
	name: string;

	// Event handlers
	// NOTE: Receives an empty message when a save succeeds, so a previous error is cleared
	onErrorMessageChange: (message: string) => void;
	onSave: () => Promise<void>;
};

// Name of the open template, its save status and the Save button (also Ctrl/⌘ + S). The template is
// renamed on the templates list
function TemplateControls({
	areShortcutsEnabled,
	hasUnsavedChanges,
	name,
	onErrorMessageChange,
	onSave,
}: TemplateControlsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("template-editor-page");

	// --- STATES & REFS ---
	const saveButtonRef = useRef<HTMLButtonElement>(null);

	// --- COMPUTED STATES ---
	const statusLabel = content.status[hasUnsavedChanges ? "unsavedChanges" : "allSaved"].value;

	// --- HANDLERS ---
	function handleSaveClick(): void {
		onSave()
			.then(() => onErrorMessageChange(""))
			.catch(() => onErrorMessageChange(content.saveError.value));
	}

	// --- EFFECTS ---
	useSaveShortcut({ isEnabled: areShortcutsEnabled, saveButtonRef });

	return (
		<Box className="flex min-w-0 items-center gap-2">
			<Box className="flex max-w-64 min-w-0 flex-col">
				<InlineText className="truncate text-sm leading-5 font-medium">{name}</InlineText>
				<InlineText className="flex min-w-0 items-center gap-1 text-xs leading-4 text-neutral-500">
					{hasUnsavedChanges && <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />}
					<span className="truncate">{statusLabel}</span>
				</InlineText>
			</Box>
			<Tooltip content={content.saveTitle.value}>
				<Button
					ref={saveButtonRef}
					className="shrink-0"
					disabled={!hasUnsavedChanges}
					size="SM"
					variant="PRIMARY"
					onClick={handleSaveClick}
				>
					<Icon name="SAVE" />
					{content.save}
				</Button>
			</Tooltip>
		</Box>
	);
}

export default TemplateControls;
