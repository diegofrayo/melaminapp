import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Icon, Link, Paragraph, Title } from "~/components/primitive";

import { useSessionStore } from "../stores/session-store";
import AccountControls from "./account-controls";

type EditorUnsupportedScreenProps = {
	// Required props
	// NOTE: Session of the server, used until `AccountControls` loads the session in the client
	isSignedIn: boolean;
	// NOTE: `null` when the project isn't saved or the user can't read it, the viewer would show a 404
	savedProjectId: string | null;
};

// Shown instead of the editor on windows narrower than the smallest supported viewport. It's the way
// to sign in and reach the projects list from a phone.
function EditorUnsupportedScreen({
	isSignedIn,
	savedProjectId,
}: EditorUnsupportedScreenProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-unsupported-screen");
	const user = useSessionStore((state) => state.user);
	const isSessionLoaded = useSessionStore((state) => state.isLoaded);

	// --- COMPUTED STATES ---
	const isUserSignedIn = isSessionLoaded ? user !== null : isSignedIn;

	return (
		<main className={editorUnsupportedScreenStyles.screen}>
			<Title
				as="h1"
				className="text-xl"
			>
				{content.title}
			</Title>
			<Paragraph className={editorUnsupportedScreenStyles.description}>
				{content.description}
				{!isUserSignedIn && <> {content.signInHint}</>}
			</Paragraph>
			<Box className={editorUnsupportedScreenStyles.actions}>
				{savedProjectId !== null && (
					<Link
						className={editorUnsupportedScreenStyles.viewerLink}
						href={`/viewer/${savedProjectId}`}
						rel="noopener"
						target="_blank"
					>
						<Icon name="EYE" />
						{content.viewerLink}
					</Link>
				)}
				{isUserSignedIn && (
					<Link
						className={editorUnsupportedScreenStyles.projectsLink}
						href="/"
					>
						<Icon name="FOLDER" />
						{content.projectsLink}
					</Link>
				)}
				<AccountControls />
			</Box>
		</main>
	);
}

// --- STYLES ---

const editorUnsupportedScreenStyles = {
	screen: cn("flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center"),
	description: cn("max-w-sm text-sm text-neutral-600"),
	actions: cn("mt-6 flex flex-col items-center justify-center gap-2"),
	projectsLink: cn(
		"inline-flex h-9 w-48 items-center justify-center gap-2 rounded-md border border-neutral-300 px-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100",
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
	),
	viewerLink: cn(
		"inline-flex h-9 w-48 items-center justify-center gap-2 rounded-md bg-neutral-900 px-3 text-sm font-medium text-white transition-colors hover:bg-neutral-700",
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
	),
};

export default EditorUnsupportedScreen;
