import { ApiError, isRecord } from "../api-route.utils";
import type { ProjectSceneFile } from "./projects.types";

const PROJECT_NAME_MAX_LENGTH = 100;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isProjectId(projectId: string): boolean {
	return UUID_REGEX.test(projectId);
}

export function parseProjectId(projectId: string): string {
	// NOTE: Postgres fails with an invalid uuid, and it's a missing project for the client anyway
	if (!isProjectId(projectId)) {
		throw new ApiError(404, "Project not found");
	}

	return projectId;
}

// NOTE: The editor sends the id of its URL, so the project keeps that URL once it's saved
export function parseNewProjectId(body: unknown): string | undefined {
	if (!isRecord(body) || body["id"] === undefined) return undefined;

	if (typeof body["id"] !== "string" || !isProjectId(body["id"])) {
		throw new ApiError(400, "Invalid project id");
	}

	return body["id"];
}

export function parseProjectName(body: unknown): string {
	const name = isRecord(body) && typeof body["name"] === "string" ? body["name"].trim() : "";

	if (name === "" || name.length > PROJECT_NAME_MAX_LENGTH) {
		throw new ApiError(
			400,
			`The name is required, and has ${PROJECT_NAME_MAX_LENGTH} characters at most`,
		);
	}

	return name;
}

// NOTE: Only the shape is checked. The editor validates the categories, groups and objects when it opens
//       the file, and its object registry can't be imported on the server (it includes the 3D components).
//       `categories` is missing in the files saved before v3, so it defaults to an empty list, and `notes`
//       is missing in the files saved before the project notes existed, so it defaults to empty notes.
//       `boardSettings` is kept only when it's an object; the editor fills in the missing defaults.
export function parseProjectSceneFile(body: unknown): ProjectSceneFile {
	if (isRecord(body) && body["app"] === "melaminapp") {
		const { version, categories = [], groups, objects, notes, boardSettings } = body;
		const hasValidShape =
			typeof version === "number" &&
			Array.isArray(categories) &&
			Array.isArray(groups) &&
			Array.isArray(objects);

		if (hasValidShape) {
			return {
				app: "melaminapp",
				version,
				categories,
				groups,
				objects,
				notes: typeof notes === "string" ? notes : "",
				...(isRecord(boardSettings) ? { boardSettings } : {}),
			};
		}
	}

	throw new ApiError(400, "Invalid Melaminapp scene file");
}
