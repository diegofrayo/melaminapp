import { useEffect, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, InlineText, Link } from "~/components/primitive";
import dataClient from "~/features/data-client";

import { setSessionUser, useSessionStore } from "../stores/session-store";
import SignInModal from "./sign-in-modal";

// Signed-in user, with a link to their projects (the home) and the Sign out button, or the Sign in
// button that opens the magic link modal. It loads the session for the whole editor.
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
				<>
					<Link
						aria-label={content.projects.value}
						className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
						href="/"
						title={content.projects.value}
					>
						<Icon icon="FOLDER" />
					</Link>
					<InlineText
						className="truncate text-xs text-neutral-500"
						title={user.email}
					>
						{user.email}
					</InlineText>
					<Button
						aria-label={content.signOut.value}
						size="sm"
						title={content.signOut.value}
						variant="ghost"
						onClick={handleSignOutClick}
					>
						<Icon icon="LOG_OUT" />
					</Button>
				</>
			)}
			{isSignedOut && (
				<Button
					size="sm"
					variant="ghost"
					onClick={handleSignInClick}
				>
					<Icon icon="LOG_IN" />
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
