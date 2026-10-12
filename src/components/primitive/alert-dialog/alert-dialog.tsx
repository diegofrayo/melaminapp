import { AlertDialog as AlertDialogBaseUI } from "@base-ui/react/alert-dialog";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";

import Box from "../box";
import Button from "../button";
import { alertDialogStyles } from "./alert-dialog.styles";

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
		backdrop: cn(
			"dr-alert-dialog__backdrop",
			"fixed inset-0 z-50 transition-opacity duration-200",
			"data-closed:opacity-0 data-open:opacity-100 data-starting-style:opacity-0",
			alertDialogStyles.backdrop,
		),
		popup: cn(
			"dr-alert-dialog",
			"fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 px-4",
			"transition-all duration-200",
			"data-open:scale-100 data-open:opacity-100",
			"data-closed:scale-95 data-closed:opacity-0",
			"data-starting-style:scale-95 data-starting-style:opacity-0",
			alertDialogStyles.popup,
		),
		popupInner: cn("rounded-2xl p-6", alertDialogStyles.popupInner),
		title: cn("text-lg font-bold", alertDialogStyles.title),
		description: cn("mt-2 text-sm leading-relaxed", alertDialogStyles.description),
		actions: cn("mt-6 flex gap-3", alertDialogStyles.actions),
		cancelButton: cn("flex-1", alertDialogStyles.cancelButton, cancelButtonClassName),
		confirmButton: cn("flex-1", alertDialogStyles.confirmButton, confirmButtonClassName),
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
