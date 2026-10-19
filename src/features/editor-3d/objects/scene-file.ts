import type { Vector3 } from "../core/types";
import { getObjectDefinitions } from "./registry";
import type { SceneDocument, SceneGroup, SceneObject } from "./scene-object.types";

const SCENE_FILE_APP = "melamina-3d";

// NOTE: Increase this number when the format changes, and keep `parseSceneFile` able to read the
//       previous versions, so the files users already exported keep working.
//       - v1: objects only
//       - v2: adds groups (pieces of furniture)
//       Props added to an object type with a default don't need a new version, because the missing props
//       are filled by `createProps()` when parsing (e.g. the `grainDirection` and `edges` of wood sheets).
const SCENE_FILE_VERSION = 2;

type SceneFile = SceneDocument & {
	app: typeof SCENE_FILE_APP;
	version: typeof SCENE_FILE_VERSION;
};

export function serializeSceneFile({ groups, objects }: SceneDocument): string {
	const sceneFile: SceneFile = { app: SCENE_FILE_APP, version: SCENE_FILE_VERSION, groups, objects };

	return JSON.stringify(sceneFile, null, 2);
}

export function parseSceneFile(content: string): SceneDocument {
	const data: unknown = JSON.parse(content);

	if (!isRecord(data) || data["app"] !== SCENE_FILE_APP) {
		throw new Error("This file is not a Melamina 3D scene");
	}

	return parseSceneDocument({ groups: data["groups"], objects: data["objects"] });
}

type ParseSceneDocumentParams = {
	groups: unknown;
	objects: unknown;
};

// Validates a scene coming from outside the app (a file, the browser storage...):
// - invalid objects and groups are dropped
// - missing props are filled with the defaults of their object type
// - references to missing groups are removed, and so are the groups without objects
export function parseSceneDocument(params: ParseSceneDocumentParams): SceneDocument {
	const parsedGroups = parseGroups(params.groups);
	const objects = parseObjects(params.objects).map((object) => ({
		...object,
		groupId: parsedGroups.some((group) => group.id === object.groupId) ? object.groupId : null,
	}));
	const groups = parsedGroups.filter((group) => objects.some((object) => object.groupId === group.id));

	return { groups, objects };
}

// --- UTILS ---

function parseGroups(value: unknown): SceneGroup[] {
	if (!Array.isArray(value)) return [];

	return value.flatMap((item): SceneGroup[] =>
		isRecord(item) && typeof item["id"] === "string" && typeof item["name"] === "string"
			? [{ id: item["id"], name: item["name"] }]
			: [],
	);
}

function parseObjects(value: unknown): SceneObject[] {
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
				groupId: typeof item["groupId"] === "string" ? item["groupId"] : null,
				isHidden: item["isHidden"] === true,
			} as SceneObject,
		];
	});
}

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
