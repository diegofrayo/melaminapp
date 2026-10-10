import { create } from "zustand";

import type { SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "./editor-store";

const MAX_HISTORY_ENTRIES = 100;

// Changes with the same key made within this window are merged into one history entry,
// e.g. scrubbing a number field or pressing an arrow key several times
const COALESCE_WINDOW_MS = 1000;

// NOTE: Every scene change creates a new `objects` array (the store is immutable),
//       so storing the array references is enough to snapshot the scene
type HistoryState = {
	future: SceneObject[][];
	past: SceneObject[][];
};

export const useHistoryStore = create<HistoryState>()(() => ({
	future: [],
	past: [],
}));

let transactionSnapshot: SceneObject[] | null = null;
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

	if (!isSameChange) pushToPast(useEditorStore.getState().objects);
}

// Groups all the changes until `endTransaction` into a single history entry (e.g. a drag)
export function beginTransaction(): void {
	transactionSnapshot = useEditorStore.getState().objects;
	lastCoalescedChange = null;
}

export function endTransaction(): void {
	const snapshot = transactionSnapshot;
	transactionSnapshot = null;

	if (snapshot !== null && snapshot !== useEditorStore.getState().objects) pushToPast(snapshot);
}

export function undo(): void {
	const { future, past } = useHistoryStore.getState();
	const previousObjects = past.at(-1);

	if (previousObjects === undefined) return;

	useHistoryStore.setState({
		future: [useEditorStore.getState().objects, ...future],
		past: past.slice(0, -1),
	});
	restoreObjects(previousObjects);
}

export function redo(): void {
	const { future, past } = useHistoryStore.getState();
	const [nextObjects, ...remainingFuture] = future;

	if (nextObjects === undefined) return;

	useHistoryStore.setState({
		future: remainingFuture,
		past: [...past, useEditorStore.getState().objects],
	});
	restoreObjects(nextObjects);
}

export function clearHistory(): void {
	lastCoalescedChange = null;
	useHistoryStore.setState({ future: [], past: [] });
}

// --- UTILS ---

function pushToPast(objects: SceneObject[]): void {
	useHistoryStore.setState((state) => ({
		future: [],
		past: [...state.past, objects].slice(-MAX_HISTORY_ENTRIES),
	}));
}

function restoreObjects(objects: SceneObject[]): void {
	lastCoalescedChange = null;
	useEditorStore.setState((state) => ({
		objects,
		selectedObjectId: objects.some((object) => object.id === state.selectedObjectId)
			? state.selectedObjectId
			: null,
	}));
}
