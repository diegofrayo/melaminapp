import { create } from "zustand";

import type { User } from "~/features/data-client";

// The signed-in user, shared by the account controls (which load it) and the project controls
// (only signed-in users can save projects). `isLoaded` is false until the session is checked.
type SessionState = {
	user: User | null;
	isLoaded: boolean;
};

export const useSessionStore = create<SessionState>()(() => ({
	user: null,
	isLoaded: false,
}));

export function setSessionUser(user: User | null): void {
	useSessionStore.setState({ user, isLoaded: true });
}
