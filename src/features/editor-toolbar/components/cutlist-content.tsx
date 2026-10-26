import { useEffect, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { copyToClipboard } from "@diegofrayo-pkg/utilities/browser/clipboard";

import { Box, Button, Checkbox, Icon, Paragraph } from "~/components/primitive";
import { useSceneCategories, useSceneGroups, useSceneObjects } from "~/features/editor-3d";

import {
	getCutlistRows,
	getCutlistTable,
	groupCutlistRows,
	serializeCutlistCSV,
	serializeCutlistTSV,
	type CutlistTableLabels,
} from "../utils/cutlist";
import { downloadTextFile } from "../utils/download-text-file";
import { getExportFileName } from "../utils/get-export-file-name";
import CutlistTable from "./cutlist-table";

// NOTE: Byte order mark, so Excel reads the CSV as UTF-8 and shows accents correctly
const UTF8_BOM = "﻿";

type CutlistContentProps = {
	// Optional props
	exportFileName?: string;

	// Event handlers
	onClose: () => void;
};

// Body of the cutlist modal: the table of visible wood sheets (or an empty message), the "Agrupar piezas
// iguales" checkbox (on every time the modal opens; when off, one row per piece with Cantidad 1) and
// the buttons to copy what's shown as TSV and download it as CSV.
// NOTE: It's only mounted while the modal is open, so it doesn't re-render on every scene change
//       otherwise
function CutlistContent({ exportFileName, onClose }: CutlistContentProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("cutlist");
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const categories = useSceneCategories();

	// --- STATES & REFS ---
	const [isCopied, setIsCopied] = useState(false);
	const [isGrouped, setIsGrouped] = useState(true);

	// --- COMPUTED STATES ---
	const pieces = getCutlistRows({ categories, groups, objects });
	const rows = isGrouped ? groupCutlistRows(pieces) : pieces;
	const labels: CutlistTableLabels = {
		columns: {
			color: content.columns.color.value,
			furniture: content.columns.furniture.value,
			quantity: content.columns.quantity.value,
			width: content.columns.width.value,
			height: content.columns.height.value,
			description: content.columns.description.value,
			rotate: content.columns.rotate.value,
			edgePrefix: content.columns.edgePrefix.value,
			edges: {
				bottom: content.columns.edges.bottom.value,
				left: content.columns.edges.left.value,
				right: content.columns.edges.right.value,
				top: content.columns.edges.top.value,
			},
		},
		no: content.no.value,
		yes: content.yes.value,
	};
	// NOTE: The exports have extra columns to fill in the spreadsheet (e.g. "Mueble")
	const modalTable = getCutlistTable({ labels, rows, target: "modal" });
	const exportTable = getCutlistTable({ labels, rows, target: "export" });
	const isEmpty = pieces.length === 0;

	// --- HANDLERS ---
	function handleGroupedChange(checked: boolean): void {
		setIsGrouped(checked);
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
					rowIds={rows.map((row) => row.id)}
					table={modalTable}
				/>
			)}
			<Box className="flex items-center gap-4">
				<Checkbox
					checked={isGrouped}
					label={content.groupIdenticalPieces.value}
					onCheckedChange={handleGroupedChange}
				/>
				{/* NOTE: Counts pieces, not rows, so it's the same whether they're grouped or not */}
				<Paragraph className="flex-1 text-xs text-neutral-500">
					{content.piecesCount} {pieces.length} · {content.sizesHint}
				</Paragraph>
				<Button
					disabled={isEmpty}
					variant="GHOST"
					onClick={handleCopyClick}
				>
					<Icon name={isCopied ? "CHECK" : "COPY"} />
					{isCopied ? content.copied : content.copy}
				</Button>
				<Button
					disabled={isEmpty}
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
		</>
	);
}

export default CutlistContent;
