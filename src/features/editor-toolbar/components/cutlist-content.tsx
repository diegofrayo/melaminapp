import { useEffect, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { copyToClipboard } from "@diegofrayo-pkg/utilities/browser/clipboard";

import { Box, Button, Checkbox, Icon, Paragraph } from "~/components/primitive";
import {
	useSceneBoardSettings,
	useSceneCategories,
	useSceneGroups,
	useSceneObjects,
} from "~/features/editor-3d";

import { useCutlistTableLabels } from "../hooks/use-cutlist-table-labels";
import { getCutlistRows, getExcludedCutlistRows, groupCutlistRows } from "../utils/cutlist";
import { joinCutlistStrips } from "../utils/cutlist-strips";
import {
	getCutlistTable,
	serializeCutlistCSV,
	serializeCutlistTSV,
	type CutlistTemplate,
} from "../utils/cutlist-table";
import { readCutlistTemplate, saveCutlistTemplate } from "../utils/cutlist-template-preference";
import { downloadTextFile } from "../utils/download-text-file";
import { getExportFileName } from "../utils/get-export-file-name";
import CutlistTable from "./cutlist-table";
import CutlistTemplateSelect from "./cutlist-template-select";

// NOTE: Byte order mark, so Excel reads the CSV as UTF-8 and shows accents correctly
const UTF8_BOM = "﻿";

type CutlistContentProps = {
	// Optional props
	exportFileName?: string;

	// Event handlers
	onClose: () => void;
};

// Body of the cutlist modal: the table of visible wood sheets, with the ones left out of the cutlist at
// the end in a lighter color (or an empty message), the "Unir piezas angostas" checkbox (on every time the
// modal opens; when on, the strips are joined into blocks as in the "Tableros" modal), the "Agrupar piezas
// iguales" checkbox (on every time the modal opens; when off, one row per piece with Cantidad 1), the
// "Plantilla" select (the template chosen last in this browser) and the buttons to copy the included
// pieces as shown as TSV and download them as CSV, in the format of that template.
// NOTE: It's only mounted while the modal is open, so it doesn't re-render on every scene change
//       otherwise
function CutlistContent({ exportFileName, onClose }: CutlistContentProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("cutlist");
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const categories = useSceneCategories();
	const boardSettings = useSceneBoardSettings();
	const labels = useCutlistTableLabels();

	// --- STATES & REFS ---
	const [isCopied, setIsCopied] = useState(false);
	const [isGrouped, setIsGrouped] = useState(true);
	const [isJoined, setIsJoined] = useState(true);
	// NOTE: Only mounted while the modal is open (never on the server), so the storage can be read here
	const [template, setTemplate] = useState<CutlistTemplate>(readCutlistTemplate);

	// --- COMPUTED STATES ---
	const pieces = getCutlistRows({ categories, groups, objects });
	const excludedPieces = getExcludedCutlistRows({ categories, groups, objects });
	// NOTE: Strips are joined before grouping, from the single pieces, as in the "Tableros" modal
	const joinedPieces = isJoined
		? joinCutlistStrips({
				rows: pieces,
				settings: boardSettings,
				stripsLabel: content.stripsLabel.value,
			})
		: pieces;
	const rows = isGrouped ? groupCutlistRows(joinedPieces) : joinedPieces;
	// NOTE: Grouped on their own, so an excluded piece is never merged with an included one. They're
	//       never joined, since they're not cut
	const excludedRows = isGrouped ? groupCutlistRows(excludedPieces) : excludedPieces;
	// NOTE: The exports have the columns of the chosen template, not the modal's
	const modalTable = getCutlistTable({ labels, rows, target: "modal" });
	const excludedModalTable = getCutlistTable({ labels, rows: excludedRows, target: "modal" });
	// NOTE: Excluded pieces are only shown in the modal, never exported
	const exportTable = getCutlistTable({ labels, rows, target: template });
	const isExportEmpty = pieces.length === 0;
	const isEmpty = isExportEmpty && excludedPieces.length === 0;

	// --- HANDLERS ---
	function handleGroupedChange(checked: boolean): void {
		setIsGrouped(checked);
	}

	function handleJoinedChange(checked: boolean): void {
		setIsJoined(checked);
	}

	function handleTemplateChange(value: CutlistTemplate): void {
		setTemplate(value);
		saveCutlistTemplate(value);
	}

	function handleCopyClick(): void {
		copyTable().catch(() => undefined);
	}

	function handleDownloadClick(): void {
		downloadTextFile({
			content: `${UTF8_BOM}${serializeCutlistCSV(exportTable)}`,
			fileName: `${getCSVBaseName()}.csv`,
			mimeType: "text/csv;charset=utf-8",
		});
	}

	// --- UTILS ---
	async function copyTable(): Promise<void> {
		await copyToClipboard(serializeCutlistTSV(exportTable));
		setIsCopied(true);
	}

	// NOTE: Scenes not saved as a project yet have no name, so the file is just "lista-de-cortes.csv"
	function getCSVBaseName(): string {
		const suffix = content.fileNameSuffix.value;
		const hasProjectName = exportFileName !== undefined && exportFileName.trim() !== "";

		return hasProjectName ? `${getExportFileName(exportFileName)}-${suffix}` : suffix;
	}

	// --- EFFECTS ---
	useEffect(
		function resetCopiedFeedback() {
			if (!isCopied) return undefined;

			const timeoutId = window.setTimeout(() => {
				setIsCopied(false);
			}, 2000);

			return (): void => {
				window.clearTimeout(timeoutId);
			};
		},
		[isCopied],
	);

	return (
		<>
			{isEmpty && (
				<Paragraph className="py-6 text-center text-sm text-neutral-500">{content.empty}</Paragraph>
			)}
			{isEmpty === false && (
				<CutlistTable
					excluded={{
						heading: content.excludedHeading.value,
						rowIds: excludedRows.map((row) => row.id),
						rows: excludedModalTable.rows,
					}}
					rowIds={rows.map((row) => row.id)}
					table={modalTable}
				/>
			)}
			<Box className="flex flex-wrap justify-between gap-4">
				<Box className="mr-auto flex items-center gap-4">
					<Checkbox
						checked={isJoined}
						label={content.joinNarrowPieces.value}
						onCheckedChange={handleJoinedChange}
					/>
					<Checkbox
						checked={isGrouped}
						label={content.groupIdenticalPieces.value}
						onCheckedChange={handleGroupedChange}
					/>
					{/* NOTE: Counts included pieces, not rows, so it's the same whether they're joined or grouped or not */}
					<Paragraph className="flex-1 text-xs text-neutral-500">
						{content.piecesCount} {pieces.length} · {content.sizesHint}
					</Paragraph>
				</Box>

				<Box className="ml-auto flex items-center gap-4 self-end">
					<CutlistTemplateSelect
						value={template}
						onValueChange={handleTemplateChange}
					/>
					<Button
						disabled={isExportEmpty}
						variant="GHOST"
						onClick={handleCopyClick}
					>
						<Icon name={isCopied ? "CHECK" : "COPY"} />
						{isCopied ? content.copied : content.copy}
					</Button>
					<Button
						disabled={isExportEmpty}
						variant="GHOST"
						onClick={handleDownloadClick}
					>
						<Icon name="DOWNLOAD" />
						{content.downloadCSV}
					</Button>
					<Button
						variant="PRIMARY"
						onClick={onClose}
					>
						{content.close}
					</Button>
				</Box>
			</Box>
		</>
	);
}

export default CutlistContent;
