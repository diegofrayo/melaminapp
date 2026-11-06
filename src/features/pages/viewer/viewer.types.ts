// What the public route of the backend returns. It isn't validated yet, the page validates it when it
// restores the scene.
export type ViewerPageProject = {
	name: string;
	groups: unknown[];
	objects: unknown[];
};
