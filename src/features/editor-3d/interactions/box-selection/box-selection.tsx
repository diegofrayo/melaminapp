import { useBoxSelection } from "./use-box-selection";

// Mounts the box selection listeners. It must be rendered inside the `Canvas`, to access the camera.
function BoxSelection(): null {
	// --- HOOKS ---
	useBoxSelection();

	return null;
}

export default BoxSelection;
