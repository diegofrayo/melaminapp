import type { Vector3 } from "../core/types";
import { getObjectDefinitions } from "./registry";
import type { SceneObject } from "./scene-object.types";

const SCENE_FILE_APP = "melamina-3d";

// NOTE: Increase this number when the format changes, and keep `parseSceneFile` able to read the
//       previous versions, so the files users already exported keep working
const SCENE_FILE_VERSION = 1;

type SceneFile = {
	app: typeof SCENE_FILE_APP;
	version: typeof SCENE_FILE_VERSION;
	objects: SceneObject[];
};

export function serializeSceneFile(objects: SceneObject[]): string {
	const sceneFile: SceneFile = { app: SCENE_FILE_APP, version: SCENE_FILE_VERSION, objects };

	return JSON.stringify(sceneFile, null, 2);
}

export function parseSceneFile(content: string): SceneObject[] {
	const data: unknown = JSON.parse(content);

	if (!isRecord(data) || data["app"] !== SCENE_FILE_APP) {
		throw new Error("This file is not a Melamina 3D scene");
	}

	return parseSceneObjects(data["objects"]);
}

// Validates objects coming from outside the app (a file, the browser storage...). Invalid objects
// are dropped, and missing props are filled with the defaults of their object type.
export function parseSceneObjects(value: unknown): SceneObject[] {
	if (!Array.isArray(value)) return [];

	const definitions = getObjectDefinitions();

	return value.flatMap((item): SceneObject[] => {
		if (!isRecord(item) || typeof item["id"] !== "string" || typeof item["name"] !== "string") return [];

		const definition = definitions.find((definitionItem) => definitionItem.type === item["type"]);
		const position = item["position"];
		const rotation = item["rotation"];

		if (!definition || !isVector3(position) || !isVector3(rotation) || !isRecord(item["props"]))
			return [];

		return [
			{
				id: item["id"],
				name: item["name"],
				type: definition.type,
				props: { ...definition.createProps(), ...item["props"] },
				position,
				rotation,
			},
		];
	});
}

// --- UTILS ---

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isVector3(value: unknown): value is Vector3 {
	return (
		isRecord(value) &&
		typeof value["x"] === "number" &&
		typeof value["y"] === "number" &&
		typeof value["z"] === "number"
	);
}
