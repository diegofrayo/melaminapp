import { useIntlayer } from "next-intlayer";

import { Box, Button, Paragraph } from "~/components/primitive";

type ProjectNotesViewProps = {
	notes: string;

	// Event handlers
	onClose: () => void;
	onEditClick: () => void;
};

// The project notes as plain text (line breaks kept), or an empty state when there are none
function ProjectNotesView({ notes, onClose, onEditClick }: ProjectNotesViewProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("project-notes");

	// --- COMPUTED STATES ---
	// NOTE: Notes with only spaces or line breaks show the empty state too
	const hasNotes = notes.trim() !== "";

	return (
		<>
			<Box className="min-h-24 flex-1 overflow-y-auto rounded-md border border-neutral-200 bg-neutral-50 p-3">
				{hasNotes && (
					<Paragraph className="text-sm break-words whitespace-pre-wrap text-neutral-800">
						{notes}
					</Paragraph>
				)}
				{hasNotes === false && (
					<Paragraph className="text-sm text-neutral-500">{content.empty}</Paragraph>
				)}
			</Box>
			<Box className="flex justify-end gap-2">
				<Button
					variant="GHOST"
					onClick={onClose}
				>
					{content.close}
				</Button>
				<Button
					variant="PRIMARY"
					onClick={onEditClick}
				>
					{content.edit}
				</Button>
			</Box>
		</>
	);
}

export default ProjectNotesView;
