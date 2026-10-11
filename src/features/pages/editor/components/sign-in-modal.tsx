import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, Modal, Text, TextInput, Title } from "~/components/primitive";
import dataClient from "~/features/data-client";

type SignInModalProps = {
	// Required props
	visible: boolean;

	// Event handlers
	onClose: () => void;
};

type SendStatus = "idle" | "sending" | "sent" | "error";

// Asks for the email and sends a magic link to it. Opening the link signs the user in.
function SignInModal({ visible, onClose }: SignInModalProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("account-controls");

	// --- STATES & REFS ---
	const [email, setEmail] = useState("");
	const [status, setStatus] = useState<SendStatus>("idle");

	// --- COMPUTED STATES ---
	const isSending = status === "sending";
	const isSent = status === "sent";
	const isSendDisabled = isSending || email.trim() === "";

	// --- STYLES ---
	const classes = {
		description: "text-sm text-neutral-600",
		actions: "flex justify-end gap-2",
	};

	// --- HANDLERS ---
	function handleEmailChange(newEmail: string): void {
		setEmail(newEmail);
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();
		sendMagicLink().catch(handleSendError);
	}

	function handleSendError(): void {
		setStatus("error");
	}

	function handleClose(): void {
		setStatus("idle");
		onClose();
	}

	// --- UTILS ---
	async function sendMagicLink(): Promise<void> {
		setStatus("sending");
		// NOTE: Comes back to this project, so an anonymous user can save it after signing in
		await dataClient.auth.sendMagicLink({ email: email.trim(), redirectPath: window.location.pathname });
		setStatus("sent");
	}

	return (
		<Modal
			className="w-80 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
			visible={visible}
			onCloseHandler={handleClose}
		>
			<Box className="flex flex-col gap-3">
				<Title
					as="h2"
					className="text-base font-semibold"
				>
					{content.signInModal.title}
				</Title>

				{isSent && (
					<>
						<Text className={classes.description}>
							{content.signInModal.sent} <strong>{email.trim()}</strong>
						</Text>
						<Box className={classes.actions}>
							<Button onClick={handleClose}>{content.signInModal.close}</Button>
						</Box>
					</>
				)}

				{!isSent && (
					<form
						className="flex flex-col gap-3"
						onSubmit={handleSubmit}
					>
						<Text className={classes.description}>{content.signInModal.description}</Text>
						<TextInput
							label={content.signInModal.email.value}
							type="email"
							value={email}
							onValueChange={handleEmailChange}
						/>
						{status === "error" && (
							<Text className="text-xs text-red-600">{content.signInModal.sendError}</Text>
						)}
						<Box className={classes.actions}>
							<Button
								type="button"
								variant="ghost"
								onClick={handleClose}
							>
								{content.signInModal.cancel}
							</Button>
							<Button
								disabled={isSendDisabled}
								type="submit"
							>
								<Icon icon="LOG_IN" />
								{isSending ? content.signInModal.sending : content.signInModal.send}
							</Button>
						</Box>
					</form>
				)}
			</Box>
		</Modal>
	);
}

export default SignInModal;
