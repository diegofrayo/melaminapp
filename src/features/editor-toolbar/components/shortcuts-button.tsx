import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Modal, Title } from "~/components/primitive";

import ShortcutsList from "./shortcuts-list";
import ToolbarButton from "./toolbar-button";

// Toolbar button that opens the mouse and keyboard reference in a modal
function ShortcutsButton(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");

	// --- STATES & REFS ---
	const [isOpen, setIsOpen] = useState(false);

	// --- HANDLERS ---
	function handleOpenClick(): void {
		setIsOpen(true);
	}

	function handleClose(): void {
		setIsOpen(false);
	}

	return (
		<>
			<ToolbarButton
				icon="KEYBOARD"
				label={content.shortcuts.title.value}
				onClick={handleOpenClick}
			/>
			{/* NOTE: The popup fits the viewport, the list scrolls so "Cerrar" stays reachable */}
			<Modal
				className="flex max-h-[85dvh] w-[28rem] max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
				visible={isOpen}
				onCloseHandler={handleClose}
			>
				<Title
					as="h2"
					className="text-base"
				>
					{content.shortcuts.title}
				</Title>
				<Box className="min-h-0 flex-1 overflow-y-auto">
					<ShortcutsList />
				</Box>
				<Box className="flex justify-end">
					<Button
						variant="PRIMARY"
						onClick={handleClose}
					>
						{content.shortcuts.close}
					</Button>
				</Box>
			</Modal>
		</>
	);
}

export default ShortcutsButton;
