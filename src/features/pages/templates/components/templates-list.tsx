import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Icon, InlineText, Link } from "~/components/primitive";
import type { Template } from "~/features/data-client";

import TemplateActions from "./template-actions";

type DropPosition = "before" | "after";

type DropTarget = {
	templateId: Template["id"];
	position: DropPosition;
};

type TemplatesListProps = {
	// Required props
	templates: Template[];

	// Event handlers
	onArchive: (templateId: Template["id"]) => void;
	onArchiveError: () => void;
	onRename: (template: Template) => void;
	onReorder: (templates: Template[]) => void;
};

// The templates in their order. Each one opens its editor, and they're reordered by dragging their handle
// (native HTML drag and drop): dropping on the upper half of a row places it before that row
function TemplatesList({
	templates,
	onArchive,
	onArchiveError,
	onRename,
	onReorder,
}: TemplatesListProps): React.ReactElement {
	// --- STATES & REFS ---
	const [draggedId, setDraggedId] = useState<Template["id"] | null>(null);
	const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

	// --- HANDLERS ---
	function handleDragStart(templateId: Template["id"]): void {
		setDraggedId(templateId);
	}

	function handleDragEnd(): void {
		setDraggedId(null);
		setDropTarget(null);
	}

	function handleDragOver(target: DropTarget): void {
		if (draggedId === null) return;

		// NOTE: Over the dragged row itself there's nowhere to move it
		setDropTarget(draggedId === target.templateId ? null : target);
	}

	function handleDrop(): void {
		if (draggedId !== null && dropTarget !== null) {
			const reordered = moveTemplate({ templates, draggedId, dropTarget });

			if (reordered.some((template, index) => template.id !== templates[index]?.id)) {
				onReorder(reordered);
			}
		}

		handleDragEnd();
	}

	return (
		<ul className="flex flex-col divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200 bg-white">
			{templates.map((template) => (
				<TemplatesListItem
					key={template.id}
					dropPosition={dropTarget?.templateId === template.id ? dropTarget.position : null}
					isDragged={template.id === draggedId}
					template={template}
					onArchive={onArchive}
					onArchiveError={onArchiveError}
					onDragEnd={handleDragEnd}
					onDragOver={handleDragOver}
					onDragStart={handleDragStart}
					onDrop={handleDrop}
					onRename={onRename}
				/>
			))}
		</ul>
	);
}

export default TemplatesList;

// --- COMPONENTS ---

// => TemplatesListItem <=

type TemplatesListItemProps = {
	dropPosition: DropPosition | null;
	isDragged: boolean;
	template: Template;

	// Event handlers
	onArchive: (templateId: Template["id"]) => void;
	onArchiveError: () => void;
	onDragEnd: () => void;
	onDragOver: (target: DropTarget) => void;
	onDragStart: (templateId: Template["id"]) => void;
	onDrop: () => void;
	onRename: (template: Template) => void;
};

function TemplatesListItem({
	dropPosition,
	isDragged,
	template,
	onArchive,
	onArchiveError,
	onDragEnd,
	onDragOver,
	onDragStart,
	onDrop,
	onRename,
}: TemplatesListItemProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("templates-page");

	// --- STYLES ---
	const styles = templatesListItemStyles({ dropPosition, isDragged });

	// --- HANDLERS ---
	function handleDragStart(event: React.DragEvent<HTMLElement>): void {
		const row = event.currentTarget.closest("li");

		event.dataTransfer.effectAllowed = "move";
		// NOTE: Firefox doesn't start the drag without data
		event.dataTransfer.setData("text/plain", template.id);
		if (row) event.dataTransfer.setDragImage(row, 0, row.offsetHeight / 2);
		onDragStart(template.id);
	}

	function handleDragOver(event: React.DragEvent<HTMLLIElement>): void {
		event.preventDefault();
		event.dataTransfer.dropEffect = "move";

		const { top, height } = event.currentTarget.getBoundingClientRect();

		onDragOver({
			templateId: template.id,
			position: event.clientY < top + height / 2 ? "before" : "after",
		});
	}

	function handleDrop(event: React.DragEvent<HTMLLIElement>): void {
		event.preventDefault();
		onDrop();
	}

	return (
		<li
			className={styles.row}
			onDragOver={handleDragOver}
			onDrop={handleDrop}
		>
			<Box
				draggable
				className={styles.handle}
				title={content.dragToReorder.value}
				onDragEnd={onDragEnd}
				onDragStart={handleDragStart}
			>
				<Icon name="DRAG_HANDLE" />
			</Box>
			<Link
				className={styles.link}
				href={`/templates/${template.id}`}
			>
				<InlineText className="truncate font-medium">{template.name}</InlineText>
				<InlineText className="text-xs text-neutral-500">
					{content.updatedAt} {formatDate(template.updatedAt)}
				</InlineText>
			</Link>
			<TemplateActions
				template={template}
				onArchive={onArchive}
				onArchiveError={onArchiveError}
				onRename={onRename}
			/>
		</li>
	);
}

const templatesListItemStyles = ({
	dropPosition,
	isDragged,
}: {
	dropPosition: DropPosition | null;
	isDragged: boolean;
}) =>
	({
		row: cn(
			"relative flex items-center gap-1 pr-2 transition-colors hover:bg-neutral-50",
			isDragged && "opacity-50",
			dropPosition === "before" && "shadow-[inset_0_2px_0_0_var(--color-sky-500)]",
			dropPosition === "after" && "shadow-[inset_0_-2px_0_0_var(--color-sky-500)]",
		),
		handle: cn(
			"flex cursor-grab items-center self-stretch pl-3 text-neutral-400 active:cursor-grabbing",
		),
		link: cn(
			"flex min-w-0 flex-1 flex-col gap-0.5 px-2 py-3 focus-visible:outline-2 focus-visible:outline-sky-500",
		),
	}) as const;

// --- UTILS ---

type MoveTemplateParams = {
	templates: Template[];
	draggedId: Template["id"];
	dropTarget: DropTarget;
};

function moveTemplate({ templates, draggedId, dropTarget }: MoveTemplateParams): Template[] {
	const dragged = templates.find(({ id }) => id === draggedId);

	if (dragged === undefined) return templates;

	const rest = templates.filter(({ id }) => id !== draggedId);
	const targetIndex = rest.findIndex(({ id }) => id === dropTarget.templateId);
	const insertIndex = dropTarget.position === "before" ? targetIndex : targetIndex + 1;

	return [...rest.slice(0, insertIndex), dragged, ...rest.slice(insertIndex)];
}

function formatDate(isoDate: string): string {
	return new Date(isoDate).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });
}
