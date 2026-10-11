import { AlertDialog as AlertDialogBaseUI } from "@base-ui/react/alert-dialog";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";

import Box from "./box";
import Button from "./button";

// --- PROPS & TYPES ---

type AlertDialogProps = {
	description: string;
	open: boolean;
	title: string;
	cancelButtonClassName?: string;
	cancelLabel?: string;
	confirmButtonClassName?: string;
	confirmLabel?: string;
	disabled?: boolean;
	onCancel?: () => void;
	onConfirm: () => void;
	onOpenChange: (open: boolean) => void;
};

// --- COMPONENT DEFINITION ---

function AlertDialog({
	description,
	open,
	title,
	cancelButtonClassName = "",
	cancelLabel = "Cancel",
	confirmButtonClassName = "",
	confirmLabel = "Confirm",
	disabled = false,
	onCancel,
	onConfirm,
	onOpenChange,
}: AlertDialogProps): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		backdrop:
			"fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-sm transition-opacity duration-200 data-open:opacity-100 data-closed:opacity-0 data-starting-style:opacity-0",
		popup: cn([
			"fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 px-4",
			"transition-all duration-200",
			"data-open:scale-100 data-open:opacity-100",
			"data-closed:scale-95 data-closed:opacity-0",
			"data-starting-style:scale-95 data-starting-style:opacity-0",
		]),
		popupInner: "rounded-lg border border-neutral-200 bg-white p-6 shadow-lg",
		title: "text-lg font-semibold text-neutral-900",
		description: "mt-2 text-sm leading-relaxed text-neutral-600",
		actions: "mt-6 flex gap-3",
		cancelButton: cn("flex-1 border border-neutral-300", cancelButtonClassName),
		confirmButton: cn("flex-1", confirmButtonClassName),
	};

	// --- HANDLERS ---
	function handleConfirmClick(): void {
		onConfirm();
	}

	function handleCancelClick(): void {
		onCancel?.();
	}

	return (
		<AlertDialogBaseUI.Root
			open={open}
			onOpenChange={onOpenChange}
		>
			<AlertDialogBaseUI.Portal>
				<AlertDialogBaseUI.Backdrop
					className={classes.backdrop}
					forceRender
				/>
				<AlertDialogBaseUI.Popup className={classes.popup}>
					<Box className={classes.popupInner}>
						<AlertDialogBaseUI.Title className={classes.title}>{title}</AlertDialogBaseUI.Title>
						<AlertDialogBaseUI.Description className={classes.description}>
							{description}
						</AlertDialogBaseUI.Description>

						<Box className={classes.actions}>
							<AlertDialogBaseUI.Close
								render={
									<Button
										className={classes.cancelButton}
										disabled={disabled}
										variant="ghost"
									/>
								}
								onClick={handleCancelClick}
							>
								{cancelLabel}
							</AlertDialogBaseUI.Close>

							<AlertDialogBaseUI.Close
								render={
									<Button
										className={classes.confirmButton}
										disabled={disabled}
									/>
								}
								onClick={handleConfirmClick}
							>
								{confirmLabel}
							</AlertDialogBaseUI.Close>
						</Box>
					</Box>
				</AlertDialogBaseUI.Popup>
			</AlertDialogBaseUI.Portal>
		</AlertDialogBaseUI.Root>
	);
}

export default AlertDialog;
