import { parseSceneAction } from "../actions/parse-scene-action";
import type { Vector3 } from "../core/types";
import { parseBoardSettings } from "./board-settings";
import type { GuideLineProps } from "./guide-line/guide-line.types";
import { getGuideLinePosition } from "./guide-line/guide-line.utils";
import { isRecord } from "./parse-props";
import { getObjectDefinitions } from "./registry";
import type { SceneCategory, SceneDocument, SceneGroup, SceneObject } from "./scene-object.types";

const SCENE_FILE_APP = "melaminapp";

// NOTE: Increase this number when the format changes, and keep `parseSceneFile` able to read the
//       previous versions, so the files users already exported keep working.
//       - v1: objects only
//       - v2: adds groups (pieces of furniture)
//       - v3: adds categories (folders of the objects list) and the `categoryId` of groups and objects
//       Props added to an object type with a default don't need a new version, because the missing or
//       invalid props get their `createProps()` default when parsing (see `ObjectDefinition.parseProps`),
//       e.g. the `grainDirection` and `edges` of wood sheets.
//       New object types don't need a new version either, because older parsers drop the unknown types
//       (e.g. the `guide-line` objects of the "Medir" tool).
//       Neither do the project `notes` (a file without them gets empty notes) nor the `boardSettings`
//       (a file without them gets the default boards).
//       Nor the `action` of groups and wood sheets (a file without it gets no action).
const SCENE_FILE_VERSION = 3;

type SceneFile = SceneDocument & {
	app: typeof SCENE_FILE_APP;
	version: typeof SCENE_FILE_VERSION;
};

export function createSceneFile({
	categories,
	groups,
	objects,
	notes,
	boardSettings,
}: SceneDocument): SceneFile {
	return {
		app: SCENE_FILE_APP,
		version: SCENE_FILE_VERSION,
		categories,
		groups,
		objects,
		notes,
		boardSettings,
	};
}

export function serializeSceneFile(document: SceneDocument): string {
	return JSON.stringify(createSceneFile(document), null, 2);
}

export function parseSceneFile(content: string): SceneDocument {
	const data: unknown = JSON.parse(content);

	if (!isRecord(data) || data["app"] !== SCENE_FILE_APP) {
		throw new Error("This file is not a Melaminapp scene");
	}

	return parseSceneDocument({
		categories: data["categories"],
		groups: data["groups"],
		objects: data["objects"],
		notes: data["notes"],
		boardSettings: data["boardSettings"],
	});
}

type ParseSceneDocumentParams = {
	// Missing in the scenes saved before categories existed (v1/v2 files, old drafts and cloud scenes)
	categories?: unknown;
	groups: unknown;
	objects: unknown;
	// Missing in the scenes saved before the notes existed
	notes?: unknown;
	// Missing in the scenes saved before the "Tableros" modal existed
	boardSettings?: unknown;
};

// Validates a scene coming from outside the app (a file, the browser storage...):
// - invalid objects and groups are dropped
// - missing or invalid props get the defaults of their object type, one by one, and unknown props are left
//   out (see `ObjectDefinition.parseProps`, which can also drop the object, e.g. a guide without axis)
// - references to missing groups are removed, and so are the groups without objects
// - references to missing categories are removed (empty categories are kept), and grouped objects
//   lose their own category, because they follow their group's one
// - notes that aren't a string become empty notes
// - missing or invalid board settings get their defaults, one by one
// NOTE: Duplicated category names are kept as they are; names are only validated when creating or
//       renaming a category
export function parseSceneDocument(params: ParseSceneDocumentParams): SceneDocument {
	const categories = parseCategories(params.categories);
	const categoryIds = new Set(categories.map(({ id }) => id));
	const parsedGroups = parseGroups(params.groups);
	const toExistingCategoryId = (categoryId: string | null): string | null =>
		categoryId !== null && categoryIds.has(categoryId) ? categoryId : null;
	const objects = parseObjects(params.objects).map((object) => {
		const groupId = parsedGroups.some((group) => group.id === object.groupId) ? object.groupId : null;
		const categoryId = groupId === null ? toExistingCategoryId(object.categoryId) : null;

		return { ...object, groupId, categoryId };
	});
	const groups = parsedGroups
		.filter((group) => objects.some((object) => object.groupId === group.id))
		.map((group) => ({ ...group, categoryId: toExistingCategoryId(group.categoryId) }));

	const notes = typeof params.notes === "string" ? params.notes : "";

	return { categories, groups, objects, notes, boardSettings: parseBoardSettings(params.boardSettings) };
}

// --- UTILS ---

// NOTE: When an id is repeated, the first category wins
function parseCategories(value: unknown): SceneCategory[] {
	if (!Array.isArray(value)) return [];

	const seenIds = new Set<string>();

	return value.flatMap((item): SceneCategory[] => {
		if (!isRecord(item)) return [];

		const { id, name } = item;

		if (typeof id !== "string" || typeof name !== "string" || seenIds.has(id)) return [];

		seenIds.add(id);

		return [{ id, name }];
	});
}

function parseGroups(value: unknown): SceneGroup[] {
	if (!Array.isArray(value)) return [];

	return value.flatMap((item): SceneGroup[] =>
		isRecord(item) && typeof item["id"] === "string" && typeof item["name"] === "string"
			? [
					{
						id: item["id"],
						name: item["name"],
						categoryId: parseCategoryId(item["categoryId"]),
						isExcludedFromCutlist: item["isExcludedFromCutlist"] === true,
						action: parseSceneAction(item["action"]),
					},
				]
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

		const props = definition.parseProps(item["props"]);

		if (props === null) return [];

		const isGuide = definition.isGuide === true;

		return [
			{
				id: item["id"],
				name: item["name"],
				type: definition.type,
				props,
				// NOTE: Guides are never rotated nor grouped (see `ObjectDefinition.isGuide`), vertical guides start on
				//       the floor and horizontal ones are never below it (see `getGuideLinePosition`)
				position: isGuide
					? getGuideLinePosition({ axis: (props as GuideLineProps).axis, position })
					: position,
				rotation: isGuide ? { x: 0, y: 0, z: 0 } : rotation,
				groupId: typeof item["groupId"] === "string" && !isGuide ? item["groupId"] : null,
				categoryId: parseCategoryId(item["categoryId"]),
				isHidden: item["isHidden"] === true,
			} as SceneObject,
		];
	});
}

function parseCategoryId(value: unknown): string | null {
	return typeof value === "string" ? value : null;
}

function isVector3(value: unknown): value is Vector3 {
	return (
		isRecord(value) &&
		typeof value["x"] === "number" &&
		typeof value["y"] === "number" &&
		typeof value["z"] === "number"
	);
}
