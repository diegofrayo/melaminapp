import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Button, Icon, Modal, Title } from "~/components/primitive";

import BoardsLayoutContent from "./boards-layout-content";

// Bottom toolbar button that opens the "Tableros" modal: the stock boards the project's pieces are cut
// from, drawn with the pieces laid out on them
function BoardsLayoutButton(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");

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
			<Button
				className="shrink-0"
				size="SM"
				variant="GHOST"
				onClick={handleOpenClick}
			>
				<Icon name="BOARDS_LAYOUT" />
				{content.button}
			</Button>
			{/* NOTE: The popup fits the viewport, the boards scroll so the settings and buttons stay reachable */}
			<Modal
				className="flex max-h-[85dvh] w-[72rem] max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
				visible={isOpen}
				onCloseHandler={handleClose}
			>
				<Title
					as="h2"
					className="text-base"
				>
					{content.title}
				</Title>
				<BoardsLayoutContent onClose={handleClose} />
			</Modal>
		</>
	);
}

export default BoardsLayoutButton;
