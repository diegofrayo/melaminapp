import { useId, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Paragraph } from "~/components/primitive";

type ProjectNotesEditorProps = {
	notes: string;

	// Event handlers
	onCancel: () => void;
	onSave: (notes: string) => void;
};

// Textarea to edit the project notes (raw Markdown, with a short syntax hint under it). It starts with the current notes and gets the focus when it mounts;
// nothing changes until "Guardar".
// NOTE: There's no textarea primitive in `~/components/primitive`, so it uses the native element
function ProjectNotesEditor({ notes, onCancel, onSave }: ProjectNotesEditorProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("project-notes");
	const textareaId = useId();

	// --- STATES & REFS ---
	const [draft, setDraft] = useState(notes);

	// --- HANDLERS ---
	function handleDraftChange(event: React.ChangeEvent<HTMLTextAreaElement>): void {
		setDraft(event.target.value);
	}

	function handleSaveClick(): void {
		onSave(draft);
	}

	return (
		<>
			<label
				className="sr-only"
				htmlFor={textareaId}
			>
				{content.textareaLabel}
			</label>
			<textarea
				className="min-h-80 w-full flex-1 resize-none rounded-md border border-neutral-300 p-3 text-sm text-neutral-800 outline-none focus:border-sky-500"
				id={textareaId}
				placeholder={content.textareaPlaceholder.value}
				value={draft}
				autoFocus
				onChange={handleDraftChange}
			/>
			<Paragraph className="text-xs text-neutral-500">{content.markdownHint}</Paragraph>
			<Box className="flex justify-end gap-2">
				<Button
					variant="GHOST"
					onClick={onCancel}
				>
					{content.cancel}
				</Button>
				<Button
					variant="PRIMARY"
					onClick={handleSaveClick}
				>
					{content.save}
				</Button>
			</Box>
		</>
	);
}

export default ProjectNotesEditor;
