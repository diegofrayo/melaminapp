import { useInsertMenuTrigger } from "./use-insert-menu-trigger";

// Mounts the right click listeners of the insert menu. It must be rendered inside the `Canvas`.
function InsertMenuTrigger(): null {
	// --- HOOKS ---
	useInsertMenuTrigger();

	return null;
}

export default InsertMenuTrigger;
