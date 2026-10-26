import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

import type { CutlistTable as CutlistTableData } from "../utils/cutlist";

type CutlistTableProps = {
	// NOTE: Ids of the sheets, in the order of `table.rows`, used as the row keys
	rowIds: string[];
	table: CutlistTableData;
};

// Columns that hold numbers (cantidad, ancho, alto, espesor) are right-aligned
const NUMERIC_COLUMN_INDEXES = new Set([1, 2, 3, 4]);

// The notes wrap (keeping their line breaks); every other column stays on one line
const NOTES_COLUMN_INDEX = 5;

// Read-only table of the cutlist. It scrolls inside the modal, with the header row always visible.
// NOTE: There are no table primitives in `~/components/primitive`, so it uses the native elements
function CutlistTable({ rowIds, table }: CutlistTableProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		headerCell: cn(
			"sticky top-0 border-b border-neutral-200 bg-neutral-50 px-2 py-1.5 text-left text-xs font-semibold whitespace-nowrap text-neutral-600",
		),
		cell: cn("border-b border-neutral-100 px-2 py-1.5 align-top text-sm text-neutral-800"),
	};

	// --- UTILS ---
	function getHeaderCellClassName(columnIndex: number): string {
		return cn(classes.headerCell, NUMERIC_COLUMN_INDEXES.has(columnIndex) && "text-right");
	}

	function getCellClassName(columnIndex: number): string {
		if (NUMERIC_COLUMN_INDEXES.has(columnIndex)) return cn(classes.cell, "text-right tabular-nums");
		if (columnIndex === NOTES_COLUMN_INDEX) return cn(classes.cell, "min-w-48 whitespace-pre-wrap");

		return cn(classes.cell, "whitespace-nowrap");
	}

	return (
		<Box className="min-h-0 flex-1 overflow-auto rounded-md border border-neutral-200">
			<table className="w-full border-collapse">
				<thead>
					<tr>
						{table.header.map((label, columnIndex) => (
							<th
								key={label}
								className={getHeaderCellClassName(columnIndex)}
								scope="col"
							>
								{label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{table.rows.map((cells, rowIndex) => (
						<tr
							key={rowIds[rowIndex]}
							className="hover:bg-neutral-50"
						>
							{cells.map((cell, columnIndex) => (
								<td
									// NOTE: The header labels are unique, so they identify the column
									key={table.header[columnIndex]}
									className={getCellClassName(columnIndex)}
								>
									{cell}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</Box>
	);
}

export default CutlistTable;
