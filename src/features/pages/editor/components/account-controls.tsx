import { useEffect, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, InlineText, Tooltip } from "~/components/primitive";
import dataClient from "~/features/data-client";

import { setSessionUser, useSessionStore } from "../stores/session-store";
import SignInModal from "./sign-in-modal";

// Sign out button for a signed-in user, or the Sign in button that opens the magic link modal. It
// loads the session for the whole editor (the link to the projects is `ProjectsLink`).
function AccountControls(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("account-controls");
	const user = useSessionStore((state) => state.user);
	const isSessionLoaded = useSessionStore((state) => state.isLoaded);

	// --- STATES & REFS ---
	const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);

	// --- COMPUTED STATES ---
	const isSignedOut = isSessionLoaded && user === null;

	// --- HANDLERS ---
	function handleSignInClick(): void {
		setIsSignInModalOpen(true);
	}

	function handleSignInModalClose(): void {
		setIsSignInModalOpen(false);
	}

	function handleSignOutClick(): void {
		signOut().catch(handleSignOutError);
	}

	// NOTE: The user stays signed in, so there's nothing to update
	function handleSignOutError(error: unknown): void {
		console.error("Sign out failed:", error);
	}

	// --- UTILS ---
	async function signOut(): Promise<void> {
		await dataClient.auth.signOut();
		setSessionUser(null);
	}

	// --- EFFECTS ---
	useEffect(function loadCurrentUser() {
		dataClient.auth
			.findCurrentUser()
			.then(setSessionUser)
			.catch(() => setSessionUser(null));
	}, []);

	return (
		<Box className="flex min-w-0 items-center gap-1">
			{user !== null && (
				<Tooltip content={content.signOut.value}>
					<Button
						aria-label={content.signOut.value}
						size="SM"
						variant="GHOST"
						onClick={handleSignOutClick}
					>
						<Icon name="LOG_OUT" />
						<InlineText className="lg:hidden">{content.signOut}</InlineText>
					</Button>
				</Tooltip>
			)}
			{isSignedOut && (
				<Button
					size="SM"
					variant="GHOST"
					onClick={handleSignInClick}
				>
					<Icon name="LOG_IN" />
					{content.signIn}
				</Button>
			)}

			<SignInModal
				visible={isSignInModalOpen}
				onClose={handleSignInModalClose}
			/>
		</Box>
	);
}

export default AccountControls;
