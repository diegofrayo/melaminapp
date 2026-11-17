import { createContext, useContext } from "react";

// The DOM element of the viewer where the action markers are rendered (see `ViewerActionMarker`).
// NOTE: drei `Html` remounts its React root whenever its container changes, and without one of its own it
//       picks the element R3F connects its events to, which changes right after the first markers mount.
//       That remount races the new root on the same element and can leave a marker empty, so `ViewerCanvas`
//       gives every marker the same container from the start
export const ViewerMarkersContainerContext = createContext<React.RefObject<HTMLElement | null>>({
	current: null,
});

// NOTE: drei types `portal` as a ref that is never empty, but it falls back to its own container when it
//       is (e.g. outside `ViewerCanvas`). `ViewerCanvas` attaches its ref before the canvas renders
//       anything, so there it never is
export function useViewerMarkersContainer(): React.RefObject<HTMLElement> {
	return useContext(ViewerMarkersContainerContext) as React.RefObject<HTMLElement>;
}
