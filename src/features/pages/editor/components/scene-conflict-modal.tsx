import { useMemo, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Modal, Paragraph, Title } from "~/components/primitive";

import type { SceneConflict, SceneVersion } from "../hooks/use-scene-autosave";
import { buildSceneDiffRows, type SceneDiffLine } from "./scene-conflict-modal.utils";

type SceneConflictModalProps = {
	// Required props
	conflict: SceneConflict;

	// Event handlers
	// NOTE: Rejects when the chosen version can't be saved, the modal stays open then
	onKeepVersion: (version: SceneVersion) => Promise<void>;
};

// Shown when a saved project is opened and its draft in this browser differs from its cloud version.
// It shows both versions side by side, as JSON, and can't be closed until the user keeps one of them.
function SceneConflictModal({ conflict, onKeepVersion }: SceneConflictModalProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("scene-conflict-modal");

	// --- STATES & REFS ---
	const [savingVersion, setSavingVersion] = useState<SceneVersion | null>(null);
	const [failedVersion, setFailedVersion] = useState<SceneVersion | null>(null);

	// --- COMPUTED STATES ---
	const rows = useMemo(
		() =>
			buildSceneDiffRows({
				cloudDocument: conflict.cloudDocument,
				localDocument: conflict.localDocument,
			}),
		[conflict],
	);
	const isSaving = savingVersion !== null;

	// --- STYLES ---
	const columnTitleClassName =
		"sticky top-0 z-10 col-span-2 border-b border-neutral-200 bg-neutral-100 px-2 py-1 font-sans font-semibold";
	const classes = {
		cloudColumnTitle: cn(columnTitleClassName),
		localColumnTitle: cn(columnTitleClassName, "border-l"),
		collapsed: cn(
			"col-span-4 border-y border-neutral-200 bg-neutral-50 px-2 py-0.5 text-center text-neutral-400",
		),
	};

	// --- HANDLERS ---
	// NOTE: Escape and clicking outside don't close it, only keeping a version does
	function handleCloseRequest(): void {
		return undefined;
	}

	function handleKeepCloudClick(): void {
		keepVersion("cloud");
	}

	function handleKeepLocalClick(): void {
		keepVersion("local");
	}

	// --- UTILS ---
	function keepVersion(version: SceneVersion): void {
		setSavingVersion(version);
		setFailedVersion(null);
		onKeepVersion(version)
			.catch(() => {
				setFailedVersion(version);
			})
			.finally(() => {
				setSavingVersion(null);
			});
	}

	return (
		<Modal
			className="flex h-[min(52rem,calc(100dvh-4rem))] w-[min(80rem,calc(100vw-4rem))] flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
			visible
			onCloseHandler={handleCloseRequest}
		>
			<Box className="flex flex-col gap-1">
				<Title
					as="h2"
					className="text-base"
				>
					{content.title}
				</Title>
				<Paragraph className="text-sm text-neutral-600">{content.description}</Paragraph>
			</Box>

			<Box className="min-h-0 flex-1 overflow-y-auto rounded border border-neutral-200 font-mono text-xs leading-5">
				<Box className="grid grid-cols-[3rem_minmax(0,1fr)_3rem_minmax(0,1fr)]">
					<span className={classes.cloudColumnTitle}>{content.cloudColumn}</span>
					<span className={classes.localColumnTitle}>{content.localColumn}</span>
					{rows.map((row, index) => {
						if (row.type === "collapsed") {
							return (
								<span
									key={index}
									className={classes.collapsed}
								>
									{row.lineCount} {content.collapsedLines}
								</span>
							);
						}

						return (
							<DiffRowCells
								key={index}
								cloudLine={row.cloudLine}
								localLine={row.localLine}
							/>
						);
					})}
				</Box>
			</Box>

			{failedVersion !== null && (
				<Paragraph className="text-xs text-red-600">
					{failedVersion === "cloud" ? content.keepCloudError : content.keepLocalError}
				</Paragraph>
			)}

			<Box className="flex justify-end gap-2">
				<Button
					disabled={isSaving}
					variant="PRIMARY"
					onClick={handleKeepCloudClick}
				>
					{savingVersion === "cloud" ? content.saving : content.keepCloud}
				</Button>
				<Button
					disabled={isSaving}
					variant="PRIMARY"
					onClick={handleKeepLocalClick}
				>
					{savingVersion === "local" ? content.saving : content.keepLocal}
				</Button>
			</Box>
		</Modal>
	);
}

export default SceneConflictModal;

// --- COMPONENTS ---

type DiffRowCellsProps = {
	cloudLine: SceneDiffLine | null;
	localLine: SceneDiffLine | null;
};

// The four cells of a row: line number and text of the cloud version, then of the local one
function DiffRowCells({ cloudLine, localLine }: DiffRowCellsProps): React.ReactElement {
	return (
		<>
			<DiffLineCells line={cloudLine} />
			<DiffLineCells
				className="border-l border-neutral-200"
				line={localLine}
			/>
		</>
	);
}

type DiffLineCellsProps = {
	line: SceneDiffLine | null;
	className?: string;
};

const LINE_KIND_CLASSES: Record<SceneDiffLine["kind"] | "missing", string> = {
	added: "bg-green-50 text-green-900",
	removed: "bg-red-50 text-red-900",
	unchanged: "text-neutral-800",
	missing: "bg-neutral-50",
};

const LINE_NUMBER_KIND_CLASSES: Record<SceneDiffLine["kind"] | "missing", string> = {
	added: "bg-green-100 text-green-700",
	removed: "bg-red-100 text-red-700",
	unchanged: "text-neutral-400",
	missing: "bg-neutral-50",
};

function DiffLineCells({ line, className }: DiffLineCellsProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const kind = line?.kind ?? "missing";

	// --- STYLES ---
	const classes = {
		lineNumber: cn("px-2 text-right select-none", LINE_NUMBER_KIND_CLASSES[kind], className),
		text: cn("px-2 break-all whitespace-pre-wrap", LINE_KIND_CLASSES[kind]),
	};

	return (
		<>
			<span className={classes.lineNumber}>{line?.lineNumber}</span>
			<span className={classes.text}>{line?.text}</span>
		</>
	);
}
