import { useMeasureController } from "./use-measure-controller";

// Mounts the pointer listeners of the "Medir" tool. It must be rendered inside the `Canvas`.
function MeasureController(): null {
	// --- HOOKS ---
	useMeasureController();

	return null;
}

export default MeasureController;
