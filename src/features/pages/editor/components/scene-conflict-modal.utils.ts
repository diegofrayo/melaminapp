import { diffLines, type Change } from "diff";

import type { SceneDocument } from "~/features/editor-3d";

// Unchanged lines shown around each change, the rest of an unchanged stretch is collapsed
const CONTEXT_LINES = 3;

export type SceneDiffLine = {
	kind: "added" | "removed" | "unchanged";
	lineNumber: number;
	text: string;
};

// A row of the side-by-side view: the cloud line on the left and the local one on the right (`null`
// when the line only exists on the other side), or a stretch of unchanged lines that isn't shown
export type SceneDiffRow =
	| { type: "lines"; cloudLine: SceneDiffLine | null; localLine: SceneDiffLine | null }
	| { type: "collapsed"; lineCount: number };

type LinesRow = Extract<SceneDiffRow, { type: "lines" }>;

type BuildSceneDiffRowsParams = {
	cloudDocument: SceneDocument;
	localDocument: SceneDocument;
};

// Line diff of the two scenes as pretty-printed JSON. Removed lines followed by added lines are shown
// on the same rows, so a changed value reads as one line on each side.
export function buildSceneDiffRows({
	cloudDocument,
	localDocument,
}: BuildSceneDiffRowsParams): SceneDiffRow[] {
	const changes = diffLines(serializeForDiff(cloudDocument), serializeForDiff(localDocument));

	return collapseUnchangedRows(alignChanges(changes));
}

// --- UTILS ---

function serializeForDiff({ categories, groups, objects, notes, boardSettings }: SceneDocument): string {
	return `${JSON.stringify({ categories, groups, objects, notes, boardSettings }, null, 2)}\n`;
}

function alignChanges(changes: Change[]): LinesRow[] {
	const rows: LinesRow[] = [];
	let cloudLineNumber = 1;
	let localLineNumber = 1;

	function toDiffLines(change: Change, side: "cloud" | "local"): SceneDiffLine[] {
		const kind = getLineKind(change);

		return splitLines(change.value).map((text) => {
			const lineNumber = side === "cloud" ? cloudLineNumber++ : localLineNumber++;

			return { kind, lineNumber, text };
		});
	}

	for (let index = 0; index < changes.length; index += 1) {
		const change = changes[index];
		const nextChange = changes[index + 1];

		if (change === undefined) continue;

		if (change.added) {
			rows.push(...pairLines({ cloudLines: [], localLines: toDiffLines(change, "local") }));
		} else if (change.removed) {
			const cloudLines = toDiffLines(change, "cloud");
			const isReplaced = nextChange?.added === true;
			const localLines = isReplaced ? toDiffLines(nextChange, "local") : [];

			rows.push(...pairLines({ cloudLines, localLines }));
			if (isReplaced) index += 1;
		} else {
			const cloudLines = toDiffLines(change, "cloud");
			const localLines = toDiffLines(change, "local");

			rows.push(...pairLines({ cloudLines, localLines }));
		}
	}

	return rows;
}

function getLineKind(change: Change): SceneDiffLine["kind"] {
	if (change.added) return "added";
	if (change.removed) return "removed";

	return "unchanged";
}

// NOTE: Every change ends with a line break (the serialized JSON ends with one), so the last item is empty
function splitLines(value: string): string[] {
	const lines = value.split("\n");

	return value.endsWith("\n") ? lines.slice(0, -1) : lines;
}

type PairLinesParams = {
	cloudLines: SceneDiffLine[];
	localLines: SceneDiffLine[];
};

function pairLines({ cloudLines, localLines }: PairLinesParams): LinesRow[] {
	const rowCount = Math.max(cloudLines.length, localLines.length);

	return Array.from({ length: rowCount }, (_, index) => ({
		type: "lines",
		cloudLine: cloudLines[index] ?? null,
		localLine: localLines[index] ?? null,
	}));
}

function isUnchangedRow(row: LinesRow): boolean {
	return row.cloudLine?.kind === "unchanged" && row.localLine?.kind === "unchanged";
}

function collapseUnchangedRows(rows: LinesRow[]): SceneDiffRow[] {
	const result: SceneDiffRow[] = [];
	let index = 0;

	while (index < rows.length) {
		const runStart = index;

		while (index < rows.length && isUnchangedRow(rows[index] as LinesRow)) index += 1;

		if (index === runStart) {
			result.push(rows[index] as LinesRow);
			index += 1;
			continue;
		}

		result.push(
			...collapseRun({
				run: rows.slice(runStart, index),
				isAtStart: runStart === 0,
				isAtEnd: index === rows.length,
			}),
		);
	}

	return result;
}

type CollapseRunParams = {
	run: LinesRow[];
	isAtStart: boolean;
	isAtEnd: boolean;
};

// NOTE: The context lines are only kept on the sides of the run next to a change
function collapseRun({ run, isAtStart, isAtEnd }: CollapseRunParams): SceneDiffRow[] {
	const headCount = isAtStart ? 0 : CONTEXT_LINES;
	const tailCount = isAtEnd ? 0 : CONTEXT_LINES;
	const hiddenCount = run.length - headCount - tailCount;

	if (hiddenCount <= 1) return run;

	return [
		...run.slice(0, headCount),
		{ type: "collapsed", lineCount: hiddenCount },
		...run.slice(run.length - tailCount),
	];
}
