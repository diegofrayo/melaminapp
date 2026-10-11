import { useEffect, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, InlineText } from "~/components/primitive";
import dataClient, { type User } from "~/features/data-client";

import SignInModal from "./sign-in-modal";

// Signed-in user and the Sign out button, or the Sign in button that opens the magic link modal
function AccountControls(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("account-controls");

	// --- STATES & REFS ---
	const [user, setUser] = useState<User | null>(null);
	const [isLoadingUser, setIsLoadingUser] = useState(true);
	const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);

	// --- COMPUTED STATES ---
	const isSignedOut = !isLoadingUser && user === null;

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
		setUser(null);
	}

	// --- EFFECTS ---
	useEffect(function loadCurrentUser() {
		dataClient.auth
			.findCurrentUser()
			.then(setUser)
			.catch(() => setUser(null))
			.finally(() => setIsLoadingUser(false));
	}, []);

	return (
		<Box className="flex min-w-0 items-center gap-1">
			{user !== null && (
				<>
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
