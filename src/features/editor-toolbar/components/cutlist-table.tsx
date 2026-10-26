import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

import type { CutlistTableColumn, CutlistTable as CutlistTableData } from "../utils/cutlist";

type CutlistTableProps = {
	// NOTE: Ids of the sheets, in the order of `table.rows`, used as the row keys
	rowIds: string[];
	table: CutlistTableData;
};

// The description (the names of the pieces, several when they're grouped) wraps; every other column
// stays on one line
const WRAPPING_COLUMN_ID = "description";

// Read-only table of the cutlist. It scrolls inside the modal, with the header row always visible.
// Numeric columns are right-aligned.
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
	function getHeaderCellClassName(column: CutlistTableColumn): string {
		return cn(classes.headerCell, column.isNumeric && "text-right");
	}

	function getCellClassName(column: CutlistTableColumn): string {
		if (column.isNumeric) return cn(classes.cell, "text-right tabular-nums");
		if (column.id === WRAPPING_COLUMN_ID) return cn(classes.cell, "min-w-48");

		return cn(classes.cell, "whitespace-nowrap");
	}

	return (
		<Box className="min-h-0 flex-1 overflow-auto rounded-md border border-neutral-200">
			<table className="w-full border-collapse">
				<thead>
					<tr>
						{table.columns.map((column) => (
							<th
								key={column.id}
								className={getHeaderCellClassName(column)}
								scope="col"
							>
								{column.label}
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
							{table.columns.map((column, columnIndex) => (
								<td
									key={column.id}
									className={getCellClassName(column)}
								>
									{cells[columnIndex]}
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
