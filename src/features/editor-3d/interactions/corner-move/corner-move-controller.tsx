import { useCornerMoveController } from "./use-corner-move-controller";
import { useSourceCornerPicker } from "./use-source-corner-picker";

// Mounts the pointer listeners of the corner move (picking the source corner, then the target).
// It must be rendered inside the `Canvas`.
function CornerMoveController(): null {
	// --- HOOKS ---
	useSourceCornerPicker();
	useCornerMoveController();

	return null;
}

export default CornerMoveController;
