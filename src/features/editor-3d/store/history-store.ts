import { create } from "zustand";

import type { SceneContent } from "../objects/scene-object.types";
import { useEditorStore } from "./editor-store";

const MAX_HISTORY_ENTRIES = 100;

// Changes with the same key made within this window are merged into one history entry,
// e.g. scrubbing a number field or pressing an arrow key several times
const COALESCE_WINDOW_MS = 1000;

// NOTE: Every scene change creates new `categories`/`groups`/`objects` arrays (the store is immutable),
//       so storing the array references is enough to snapshot the scene. The project notes and the
//       board settings aren't snapshotted, so undo/redo never changes them.
type HistoryState = {
	future: SceneContent[];
	past: SceneContent[];
};

export const useHistoryStore = create<HistoryState>()(() => ({
	future: [],
	past: [],
}));

let transactionSnapshot: SceneContent | null = null;
let lastCoalescedChange: { key: string; time: number } | null = null;

type RecordChangeParams = {
	coalesceKey?: string;
};

// Must be called right before changing the scene, to save the state that undo will restore
export function recordChange({ coalesceKey }: RecordChangeParams = {}): void {
	if (transactionSnapshot !== null) return;

	const now = Date.now();
	const isSameChange =
		coalesceKey !== undefined &&
		lastCoalescedChange?.key === coalesceKey &&
		now - lastCoalescedChange.time < COALESCE_WINDOW_MS;

	lastCoalescedChange = coalesceKey === undefined ? null : { key: coalesceKey, time: now };

	if (!isSameChange) pushToPast(getCurrentDocument());
}

// Groups all the changes until `endTransaction` into a single history entry (e.g. a drag)
export function beginTransaction(): void {
	transactionSnapshot = getCurrentDocument();
	lastCoalescedChange = null;
}

export function endTransaction(): void {
	const snapshot = transactionSnapshot;
	const { categories, groups, objects } = useEditorStore.getState();
	transactionSnapshot = null;

	if (snapshot === null) return;

	const hasChanged =
		snapshot.objects !== objects || snapshot.groups !== groups || snapshot.categories !== categories;

	if (hasChanged) pushToPast(snapshot);
}

export function undo(): void {
	const { future, past } = useHistoryStore.getState();
	const previousDocument = past.at(-1);

	if (previousDocument === undefined) return;

	useHistoryStore.setState({ future: [getCurrentDocument(), ...future], past: past.slice(0, -1) });
	restoreDocument(previousDocument);
}

export function redo(): void {
	const { future, past } = useHistoryStore.getState();
	const [nextDocument, ...remainingFuture] = future;

	if (nextDocument === undefined) return;

	useHistoryStore.setState({ future: remainingFuture, past: [...past, getCurrentDocument()] });
	restoreDocument(nextDocument);
}

export function clearHistory(): void {
	lastCoalescedChange = null;
	useHistoryStore.setState({ future: [], past: [] });
}

// --- UTILS ---

function getCurrentDocument(): SceneContent {
	const { categories, groups, objects } = useEditorStore.getState();

	return { categories, groups, objects };
}

function pushToPast(document: SceneContent): void {
	useHistoryStore.setState((state) => ({
		future: [],
		past: [...state.past, document].slice(-MAX_HISTORY_ENTRIES),
	}));
}

function restoreDocument({ categories, groups, objects }: SceneContent): void {
	lastCoalescedChange = null;
	useEditorStore.setState((state) => ({
		categories,
		groups,
		objects,
		selectedObjectIds: state.selectedObjectIds.filter((id) =>
			objects.some((object) => object.id === id),
		),
	}));
}
