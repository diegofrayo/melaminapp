"use client";

import { Title } from "~/components/primitive";

import ObjectInspector from "./components/object-inspector";
import ObjectLibrary from "./components/object-library";
import SceneObjectsList from "./components/scene-objects-list";

function EditorPanel(): React.ReactElement {
	return (
		<aside className="flex h-full flex-col overflow-y-auto border-l border-neutral-200 bg-white">
			<header className="border-b border-neutral-200 p-4">
				<Title className="text-base font-semibold">Melamina 3D</Title>
			</header>
			<ObjectLibrary />
			<SceneObjectsList />
			<ObjectInspector />
		</aside>
	);
}

export default EditorPanel;
