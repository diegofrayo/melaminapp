import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Button, Icon, Modal, Title } from "~/components/primitive";

import CutlistContent from "./cutlist-content";

type CutlistButtonProps = {
	// Optional props
	// NOTE: Project name, used to name the downloaded CSV
	exportFileName?: string;
};

// Bottom toolbar button that opens the cutlist (the visible wood sheets as pieces to cut) in a modal
function CutlistButton({ exportFileName }: CutlistButtonProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("cutlist");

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
				{/* NOTE: There's no scissors/table icon in the catalog (`~/components/primitive`), so it reuses the wood sheet one */}
				<Icon name="WOOD_SHEET" />
				{content.button}
			</Button>
			{/* NOTE: The popup fits the viewport, the table scrolls so the buttons stay reachable */}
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
				<CutlistContent
					{...(exportFileName === undefined ? {} : { exportFileName })}
					onClose={handleClose}
				/>
			</Modal>
		</>
	);
}

export default CutlistButton;
