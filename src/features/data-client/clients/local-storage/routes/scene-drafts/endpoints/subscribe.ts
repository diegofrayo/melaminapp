import type { ISceneDraftsRepository } from "../../../../../common/types";
import { getSceneDraftStorageKey } from "../../../common/local-storage.db";
import findByProjectId from "./find-by-project-id";

// NOTE: Built on the browser's `storage` event, which only fires in the other tabs of the same browser
//       (never in the tab that wrote it). A `null` key means the whole storage was cleared. A draft that
//       can't be read is reported as `null`
const subscribe: ISceneDraftsRepository["subscribe"] = function subscribe(projectId, onChange) {
	const key = getSceneDraftStorageKey(projectId);

	function handleStorage(event: StorageEvent): void {
		if (event.storageArea !== window.localStorage) return;
		if (event.key !== null && event.key !== key) return;

		findByProjectId(projectId)
			.then(onChange)
			.catch(() => onChange(null));
	}

	window.addEventListener("storage", handleStorage);

	return (): void => {
		window.removeEventListener("storage", handleStorage);
	};
};

export default subscribe;
