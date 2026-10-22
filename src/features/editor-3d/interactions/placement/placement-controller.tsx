import { usePlacementController } from "./use-placement-controller";

// Mounts the pointer listeners of the placement mode. It must be rendered inside the `Canvas`.
function PlacementController(): null {
	// --- HOOKS ---
	usePlacementController();

	return null;
}

export default PlacementController;
